from __future__ import annotations

import os
import re
from collections import OrderedDict
from datetime import datetime, timezone
from typing import Annotated
from uuid import UUID

import httpx
from fastapi import Depends, Header, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .models import ReviewSession
from .session_store import InMemorySessionStore, session_store

bearer = HTTPBearer(auto_error=False)
_guest_stores: OrderedDict[str, InMemorySessionStore] = OrderedDict()


def _guest_store(token: str) -> InMemorySessionStore:
    if not re.fullmatch(r"[a-f0-9]{64}", token):
        raise HTTPException(401, "Guest session expired. Start a new guest session.")
    store = _guest_stores.get(token)
    if store is None:
        store = InMemorySessionStore()
        _guest_stores[token] = store
    _guest_stores.move_to_end(token)
    while len(_guest_stores) > 500:
        _guest_stores.popitem(last=False)
    return store


def supabase_config() -> dict[str, str] | None:
    url = os.getenv("SUPABASE_URL", "").rstrip("/")
    key = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")
    return {"url": url, "key": key} if url and key else None


class SupabaseSessionStore:
    def __init__(self, config: dict[str, str], token: str) -> None:
        self.url = config["url"]
        self.headers = {"apikey": config["key"], "Authorization": f"Bearer {token}"}
        self.rows: dict[str, dict] = {}
        self.call("GET", "/auth/v1/user")

    def call(self, method: str, path: str, *, returning=False, **kwargs):
        headers = {**self.headers, "Prefer": "return=representation"} if returning else self.headers
        try:
            result = httpx.request(method, self.url + path, headers=headers, timeout=10, **kwargs)
        except httpx.HTTPError as exc:
            raise HTTPException(503, "Brief storage is unavailable. Try again shortly.") from exc
        if result.status_code in (401, 403):
            raise HTTPException(401, "Your sign-in session is unavailable. Sign in again.")
        if result.is_error:
            raise HTTPException(503, "Brief storage could not complete the request.")
        return result.json() if result.content else None

    def snapshots(self, method="GET", *, params=None, body=None, returning=False):
        kwargs = {"params": params}
        if body is not None:
            kwargs["json"] = body
        return self.call(method, "/rest/v1/review_snapshots", returning=returning, **kwargs)

    @staticmethod
    def normalize_snapshot(row: dict) -> dict:
        snapshot = row["snapshot"]
        if "current" not in snapshot:
            row["snapshot"] = {"current": {
                **snapshot, "session_id": row["id"], "can_undo": False, "undo_count": 0,
            }}
        return row

    @staticmethod
    def validate_id(session_id: str) -> None:
        try:
            UUID(session_id)
        except ValueError as exc:
            raise HTTPException(404, "Brief not found.") from exc

    def get_row(self, session_id: str) -> dict | None:
        self.validate_id(session_id)
        if session_id not in self.rows:
            rows = self.snapshots(params={"id": f"eq.{session_id}", "limit": 1})
            if rows:
                self.rows[session_id] = self.normalize_snapshot(rows[0])
        return self.rows.get(session_id)

    def save(self, session: ReviewSession) -> ReviewSession:
        self.snapshots("POST", body={"id": session.session_id, "snapshot": {
            "current": session.model_dump(mode="json"), "undo": [], "favorite": False,
        }})
        return session

    def get(self, session_id: str) -> ReviewSession | None:
        row = self.get_row(session_id)
        return ReviewSession.model_validate(row["snapshot"]["current"]) if row else None

    def list(self) -> list[dict]:
        briefs = []
        offset = 0
        while True:
            rows = self.snapshots(params={
                "order": "updated_at.desc,id.asc", "limit": 100, "offset": offset,
                "select": "id,updated_at,snapshot",
            })
            for row in rows:
                snapshot = self.normalize_snapshot(row)["snapshot"]
                briefs.append({
                    **snapshot["current"],
                    "favorite": snapshot.get("favorite", False),
                    "updatedAt": row["updated_at"],
                })
            if len(rows) < 100:
                return briefs
            offset += len(rows)

    def write(self, row: dict, snapshot: dict) -> None:
        updated = self.snapshots("PATCH", params={
            "id": f"eq.{row['id']}", "updated_at": f"eq.{row['updated_at']}",
        }, body={"snapshot": snapshot, "updated_at": datetime.now(timezone.utc).isoformat()}, returning=True)
        if not updated:
            raise HTTPException(409, "This brief changed elsewhere. Reopen it and try again.")

    def commit_with_undo(self, session_id: str, updated_session: ReviewSession) -> ReviewSession:
        row = self.get_row(session_id)
        snapshot = row["snapshot"]
        undo = [*snapshot.get("undo", []), snapshot["current"]][-20:]
        updated_session.can_undo = True
        updated_session.undo_count = len(undo)
        self.write(row, {**snapshot, "current": updated_session.model_dump(mode="json"), "undo": undo})
        return updated_session

    def undo(self, session_id: str) -> ReviewSession:
        row = self.get_row(session_id)
        if not row:
            raise KeyError("Brief not found.")
        snapshot = row["snapshot"]
        undo = list(snapshot.get("undo", []))
        if not undo:
            raise ValueError("No previous scope state to undo.")
        current = ReviewSession.model_validate(undo.pop())
        current.can_undo = bool(undo)
        current.undo_count = len(undo)
        self.write(row, {**snapshot, "current": current.model_dump(mode="json"), "undo": undo})
        return current

    def favorite(self, session_id: str, favorite: bool) -> None:
        row = self.get_row(session_id)
        if not row:
            raise HTTPException(404, "Brief not found.")
        self.write(row, {**row["snapshot"], "favorite": favorite})

    def delete(self, session_id: str) -> None:
        self.validate_id(session_id)
        self.snapshots("DELETE", params={"id": f"eq.{session_id}"})


def get_store(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    guest_token: Annotated[str | None, Header(alias="X-Demo-Token")] = None,
):
    if guest_token:
        return _guest_store(guest_token)
    config = supabase_config()
    if not config:
        if os.getenv("RENDER"):
            raise HTTPException(503, "Account storage is not configured.")
        return session_store
    if not credentials:
        raise HTTPException(401, "Sign in to access your briefs.")
    return SupabaseSessionStore(config, credentials.credentials)
