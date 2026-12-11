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
    return {
        "status": "ok",
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "storage_mode": "private_account" if supabase_config() else "ephemeral_in_memory",
        "auth": supabase_config(),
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
