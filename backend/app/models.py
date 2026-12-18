from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, Field


RequirementStatus = Literal["confirmed", "unclear", "missing"]
SourceType = Literal["original_request", "client_clarification", "rule_engine", "user_edit"]


class RequirementItem(BaseModel):
    id: str
    category: str
    field_key: str
    statement: str
    status: RequirementStatus
    quote: str = ""
    source: SourceType = "original_request"
    quote_start: int | None = None
    quote_end: int | None = None
    flags: list[str] = Field(default_factory=list)
    reason: str = ""


class ChecklistItem(BaseModel):
    id: str
    text: str
    checked: bool = False
    category: str = "deliverable"
    source: SourceType = "original_request"
    is_acceptance_criterion: bool = False


class ExcludedItem(BaseModel):
    id: str
    text: str
    category: str = "constraint"
    source: SourceType = "original_request"


class DecisionOptionMeta(BaseModel):
    id: str
    label: str
    short_summary: str


class PriorityQuestion(BaseModel):
    id: str
    field_key: str
    question: str
    criticality: int
    unlocks_count: int = 0
    has_preview: bool = False
    options: list[DecisionOptionMeta] = Field(default_factory=list)
    status: Literal["open", "answered", "skipped"] = "open"
    answer_text: str = ""


class OpenDecision(BaseModel):
    field_key: str
    label: str
    status: Literal["unclear", "missing"]
    note: str = "To be confirmed"


class ReadinessIndicator(BaseModel):
    resolved_count: int
    total_count: int
    percentage: int
    is_ready: bool
    blocking_reasons: list[str] = Field(default_factory=list)


class ChangeLogEntry(BaseModel):
    timestamp: str
    action: str
    summary: str


class ReviewSession(BaseModel):
    session_id: str
    project_title: str
    project_type: Literal["website", "general", "mobile_app", "data_dashboard"]
    original_request: str
    ai_provider_used: str
    privacy_acknowledged: bool = True
    requirements: list[RequirementItem]
    checklist: list[ChecklistItem]
    exclusions: list[ExcludedItem] = Field(default_factory=list)
    questions: list[PriorityQuestion]
    open_decisions: list[OpenDecision]
    readiness: ReadinessIndicator
    warnings: list[str] = Field(default_factory=list)
    can_undo: bool = False
    undo_count: int = 0
    history_log: list[ChangeLogEntry] = Field(default_factory=list)
    approval_status: Literal["draft", "shared", "approved", "revision_requested"] = "draft"
    approved_version: dict | None = None
    revision_number: int = 0
    revision_history: list[dict[str, str]] = Field(default_factory=list)


class AnalyzeRequest(BaseModel):
    request_text: str = Field(..., min_length=1, max_length=5000)
    privacy_acknowledged: bool = True


class ScopePreviewRequest(BaseModel):
    session_id: str
    question_id: str
    option_a_id: str | None = None
    option_b_id: str | None = None


class ScopePreviewOptionResult(BaseModel):
    option_id: str
    label: str
    short_summary: str
    added: list[str]
    excluded: list[str]
    followups_unlocked: list[str]
    followups_removed: list[str]
    resolved_fields: dict[str, str]
    readiness_after: ReadinessIndicator


class ScopePreviewResponse(BaseModel):
    question_id: str
    question_text: str
    confirmed_unchanged: bool = True
    option_a: ScopePreviewOptionResult
    option_b: ScopePreviewOptionResult


class ClarifyRequest(BaseModel):
    session_id: str
    question_id: str
    client_answer: str = Field(..., min_length=1, max_length=1500)
    selected_option_id: str | None = None


class UndoRequest(BaseModel):
    session_id: str


class BriefUpdateRequest(BaseModel):
    session_id: str
    project_title: str | None = Field(default=None, max_length=200)
    checklist: list[ChecklistItem] | None = None


class BriefApprovalRequest(BaseModel):
    session_id: str
    action: Literal["share", "approve", "request_revision", "start_revision"]
    feedback: str = Field(default="", max_length=1500)
