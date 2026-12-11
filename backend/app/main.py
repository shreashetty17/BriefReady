from __future__ import annotations

import os
import uuid
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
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
    DecisionGraphUnavailable,
    _now_iso,
    apply_client_clarification,
    generate_scope_preview,
    verify_and_assemble_session,
)
from .session_store import session_store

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


@app.exception_handler(DecisionGraphUnavailable)
async def decision_graph_unavailable(_request: Request, _error: DecisionGraphUnavailable):
    return JSONResponse(status_code=503, content={"detail": "Decision rules are temporarily unavailable."})


@app.get("/api/health")
def health_check() -> dict[str, object]:
    return {
        "status": "ok",
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "storage_mode": "ephemeral_in_memory",
    }


@app.post("/api/analyze", response_model=ReviewSession)
async def analyze_request(payload: AnalyzeRequest) -> ReviewSession:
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
    session = await run_in_threadpool(
        verify_and_assemble_session,
        session_id=session_id,
        original_request=cleaned_text,
        raw_extraction=raw_extraction,
        ai_provider_used=provider,
        privacy_acknowledged=payload.privacy_acknowledged,
    )
    return session_store.save(session)


@app.get("/api/sessions/{session_id}", response_model=ReviewSession)
def get_session(session_id: str) -> ReviewSession:
    session = session_store.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or cleared.")
    return session


@app.delete("/api/sessions/{session_id}")
def delete_session(session_id: str) -> dict[str, str]:
    session_store.delete(session_id)
    return {"status": "cleared"}


@app.post("/api/preview", response_model=ScopePreviewResponse)
def preview_scope(payload: ScopePreviewRequest) -> ScopePreviewResponse:
    session = session_store.get(payload.session_id)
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
def clarify_requirement(payload: ClarifyRequest) -> ReviewSession:
    session = session_store.get(payload.session_id)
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

    return session_store.commit_with_undo(payload.session_id, updated)


@app.post("/api/undo", response_model=ReviewSession)
def undo_clarification(payload: UndoRequest) -> ReviewSession:
    try:
        return session_store.undo(payload.session_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.patch("/api/brief", response_model=ReviewSession)
def update_brief(payload: BriefUpdateRequest) -> ReviewSession:
    session = session_store.get(payload.session_id)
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
    return session_store.commit_with_undo(payload.session_id, session)


frontend_dist = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if (frontend_dist / "index.html").is_file():
    app.mount("/assets", StaticFiles(directory=frontend_dist / "assets"), name="assets")

    @app.get("/", include_in_schema=False)
    @app.get("/auth", include_in_schema=False)
    @app.get("/workspace", include_in_schema=False)
    @app.get("/saved", include_in_schema=False)
    def frontend():
        return FileResponse(frontend_dist / "index.html", headers={"Cache-Control": "no-cache"})
