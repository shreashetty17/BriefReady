from __future__ import annotations

import os
import uuid
from typing import Annotated

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware

from .ai_service import AIServiceError, extract_requirements
from .models import (
    AnalyzeRequest,
    BriefUpdateRequest,
    BriefApprovalRequest,
    ChangeLogEntry,
    ReviewSession,
    ScopePreviewRequest,
    ScopePreviewResponse,
    ClarifyRequest,
    UndoRequest,
)
from .rule_engine import (
    _now_iso,
    apply_client_clarification,
    generate_scope_preview,
    verify_and_assemble_session,
)
from .persistent_store import SupabaseSessionStore, get_store, supabase_config
from .session_store import InMemorySessionStore

Store = Annotated[SupabaseSessionStore | InMemorySessionStore, Depends(get_store)]

load_dotenv()

app = FastAPI(
    title="BriefReady API",
    description="EvidenceLock, ScopeIQ what-if scope preview, and ClarityLoop backend.",
    version="1.0.0",
)

raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
)
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict[str, object]:
    demo_email = os.getenv("DEMO_EMAIL", "").strip()
    demo_password = os.getenv("DEMO_PASSWORD", "")
    return {
        "status": "ok",
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "storage_mode": "private_account" if supabase_config() else "ephemeral_in_memory",
        "auth": supabase_config(),
        "demo_credentials": {"email": demo_email, "password": demo_password} if demo_email and demo_password else None,
    }


@app.post("/api/analyze", response_model=ReviewSession)
async def analyze_request(payload: AnalyzeRequest, store: Store) -> ReviewSession:
    cleaned_text = payload.request_text.strip()
    if not cleaned_text:
        raise HTTPException(status_code=400, detail="Client request text cannot be empty.")
    if len(cleaned_text) > 5000:
        raise HTTPException(status_code=400, detail="Client request exceeds the 5,000-character input limit.")
    if not payload.privacy_acknowledged:
        raise HTTPException(
            status_code=400,
            detail="Please review and acknowledge the privacy notice before analyzing client text.",
        )

    try:
        raw_extraction, provider = await extract_requirements(cleaned_text)
    except AIServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    session_id = str(uuid.uuid4())
    session = verify_and_assemble_session(
        session_id=session_id,
        original_request=cleaned_text,
        raw_extraction=raw_extraction,
        ai_provider_used=provider,
        privacy_acknowledged=payload.privacy_acknowledged,
    )
    return await run_in_threadpool(store.save, session)


class FavoriteRequest(BaseModel):
    favorite: bool


@app.get("/api/sessions")
def list_sessions(store: Store) -> list[dict]:
    return store.list() if isinstance(store, SupabaseSessionStore) else []


@app.patch("/api/sessions/{session_id}/favorite")
def favorite_session(session_id: str, payload: FavoriteRequest, store: Store) -> dict:
    if not isinstance(store, SupabaseSessionStore):
        raise HTTPException(503, "Account storage is not configured.")
    store.favorite(session_id, payload.favorite)
    return {"favorite": payload.favorite}


@app.get("/api/sessions/{session_id}", response_model=ReviewSession)
def get_session(session_id: str, store: Store) -> ReviewSession:
    session = store.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or cleared.")
    return session


@app.delete("/api/sessions/{session_id}")
def delete_session(session_id: str, store: Store) -> dict[str, str]:
    store.delete(session_id)
    return {"status": "cleared"}


@app.post("/api/preview", response_model=ScopePreviewResponse)
def preview_scope(payload: ScopePreviewRequest, store: Store) -> ScopePreviewResponse:
    session = store.get(payload.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    try:
        return generate_scope_preview(
            session=session,
            question_id=payload.question_id,
            option_a_id=payload.option_a_id,
            option_b_id=payload.option_b_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/clarify", response_model=ReviewSession)
def clarify_requirement(payload: ClarifyRequest, store: Store) -> ReviewSession:
    session = store.get(payload.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    try:
        updated = apply_client_clarification(
            session=session,
            question_id=payload.question_id,
            client_answer=payload.client_answer,
            selected_option_id=payload.selected_option_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return store.commit_with_undo(payload.session_id, updated)


@app.post("/api/undo", response_model=ReviewSession)
def undo_clarification(payload: UndoRequest, store: Store) -> ReviewSession:
    try:
        return store.undo(payload.session_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.patch("/api/brief", response_model=ReviewSession)
def update_brief(payload: BriefUpdateRequest, store: Store) -> ReviewSession:
    session = store.get(payload.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")

    if session.approval_status != "draft" and (
        (payload.project_title is not None and payload.project_title != session.project_title)
        or (payload.checklist is not None and [x.model_dump() for x in payload.checklist] != [x.model_dump() for x in session.checklist])
    ):
        raise HTTPException(409, "This version is approved. Start a revision before changing it.")

    if payload.project_title is not None:
        cleaned_title = payload.project_title.strip()
        if cleaned_title:
            session.project_title = cleaned_title
    if payload.checklist is not None:
        session.checklist = payload.checklist

    session.history_log.append(
        ChangeLogEntry(
            timestamp=_now_iso(),
            action="edit_brief",
            summary="Updated editable brief checklist or title.",
        )
    )
    return store.commit_with_undo(payload.session_id, session)


@app.post("/api/brief/approval", response_model=ReviewSession)
def update_approval(payload: BriefApprovalRequest, store: Store) -> ReviewSession:
    session = store.get(payload.session_id)
    if not session:
        raise HTTPException(404, "Brief not found.")
    now = _now_iso()
    if payload.action == "share":
        if session.approval_status == "approved":
            raise HTTPException(409, "Start a revision before sharing a new draft.")
        session.approval_status = "shared"
        summary = f"Draft shared for client approval (revision {session.revision_number + 1})."
        session.revision_history.append({"timestamp": now, "revision": str(session.revision_number + 1), "event": "shared", "feedback": ""})
    elif payload.action == "approve":
        if session.approval_status != "shared":
            raise HTTPException(409, "Share the draft before recording client approval.")
        session.approved_version = {
            "project_title": session.project_title,
            "project_type": session.project_type,
            "original_request": session.original_request,
            "requirements": [item.model_dump(mode="json") for item in session.requirements],
            "checklist": [item.model_dump(mode="json") for item in session.checklist],
            "exclusions": [item.model_dump(mode="json") for item in session.exclusions],
            "questions": [item.model_dump(mode="json") for item in session.questions],
            "approved_at": now,
            "revision_number": session.revision_number + 1,
            "client_note": payload.feedback.strip(),
        }
        session.revision_number += 1
        session.approval_status = "approved"
        summary = f"Client approved revision {session.revision_number}."
        session.revision_history.append({"timestamp": now, "revision": str(session.revision_number), "event": "approved", "feedback": payload.feedback.strip()})
    elif payload.action == "request_revision":
        if session.approval_status not in ("shared", "approved"):
            raise HTTPException(409, "Share a draft before recording a client change request.")
        session.approval_status = "revision_requested"
        summary = "Client requested changes."
        session.revision_history.append({"timestamp": now, "revision": str(session.revision_number + 1), "event": "change_request", "feedback": payload.feedback.strip()})
    else:
        if session.approval_status not in ("approved", "revision_requested"):
            raise HTTPException(409, "Record client approval or a change request before starting a revision.")
        session.approval_status = "draft"
        session.revision_history.append({"timestamp": now, "revision": str(session.revision_number + 1), "event": "revision_started", "feedback": payload.feedback.strip()})
        summary = f"Started revision {session.revision_number + 1}; the approved version is preserved."
    session.history_log.append(ChangeLogEntry(timestamp=now, action=f"approval_{payload.action}", summary=summary))
    return store.commit_with_undo(payload.session_id, session)
