from __future__ import annotations

import copy
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .models import (
    ChangeLogEntry,
    ChecklistItem,
    DecisionOptionMeta,
    ExcludedItem,
    OpenDecision,
    PriorityQuestion,
    ReadinessIndicator,
    RequirementItem,
    ReviewSession,
    ScopePreviewOptionResult,
    ScopePreviewResponse,
)

GRAPH_PATH = Path(__file__).parent / "data" / "decision_graph.json"

WORD_NUMBERS = {
    "one": 1,
    "two": 2,
    "three": 3,
    "four": 4,
    "five": 5,
    "six": 6,
    "seven": 7,
    "eight": 8,
    "nine": 9,
    "ten": 10,
    "single": 1,
}

VAGUE_TIMELINE_TERMS = [
    "asap",
    "as soon as possible",
    "urgently",
    "urgent",
    "soon",
    "immediately",
    "right away",
]

VAGUE_SPEED_TERMS = [
    "fast",
    "quick",
    "quickly",
    "speedy",
    "rapid",
]

VAGUE_DESIGN_TERMS = [
    "modern",
    "nice",
    "clean",
    "sleek",
    "good looking",
    "professional",
    "attractive",
    "cool",
    "fancy",
]

NEGATION_PAYMENT_PATTERNS = [
    r"\bno\s+online\s+payments?\b",
    r"\bno\s+payments?\b",
    r"\bwithout\s+(?:online\s+)?payments?\b",
    r"\bdon'?t\s+(?:want|need)\s+(?:online\s+)?payments?\b",
    r"\bdo\s+not\s+(?:want|need)\s+(?:online\s+)?payments?\b",
    r"\bjust\s+a\s+(?:order\s+)?form\b",
    r"\bonly\s+(?:an?\s+)?(?:order\s+)?form\b",
    r"\bno\s+checkout\b",
]

INJECTION_PATTERNS = [
    r"ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions",
    r"disregard\s+(?:all\s+)?(?:previous|prior)\s+instructions",
    r"system\s*:\s*",
    r"you\s+are\s+now\s+",
    r"mark\s+everything\s+(?:as\s+)?confirmed",
    r"override\s+rules",
]

WEBSITE_HINTS = [
    "website",
    "web site",
    "webpage",
    "landing page",
    "site",
    "online ordering",
    "e-commerce",
    "ecommerce",
    "bakery",
    "shop",
    "portfolio",
    "pages",
]

PROJECT_TYPE_HINTS = {
    "mobile_app": ("mobile app", "ios app", "android app", "iphone app"),
    "data_dashboard": ("dashboard", "analytics dashboard", "reporting dashboard", "data visualization"),
}


def load_decision_graph() -> dict[str, Any]:
    with GRAPH_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%H:%M:%S UTC")


def find_quote_span(original_text: str, quote: str) -> tuple[int | None, int | None, str]:
    """Verify that quote exists in original_text (exact or normalized whitespace).

    Returns (start_idx, end_idx, matched_substring) or (None, None, "").
    """
    if not quote or not original_text:
        return None, None, ""

    cleaned_quote = quote.strip().strip('"').strip("'").strip("“”")
    if len(cleaned_quote) < 2:
        return None, None, ""

    # Exact case-sensitive match
    idx = original_text.find(cleaned_quote)
    if idx != -1:
        return idx, idx + len(cleaned_quote), original_text[idx : idx + len(cleaned_quote)]

    # Case-insensitive match
    lower_orig = original_text.lower()
    lower_q = cleaned_quote.lower()
    idx = lower_orig.find(lower_q)
    if idx != -1:
        return idx, idx + len(cleaned_quote), original_text[idx : idx + len(cleaned_quote)]

    # Flexible whitespace regex match
    tokens = re.split(r"\s+", re.escape(cleaned_quote))
    # re.escape escapes spaces in some Python versions; split raw first
    raw_tokens = [re.escape(tok) for tok in cleaned_quote.split()]
    if raw_tokens:
        pattern = r"\s+".join(raw_tokens)
        match = re.search(pattern, original_text, flags=re.IGNORECASE)
        if match:
            return match.start(), match.end(), original_text[match.start() : match.end()]

    return None, None, ""


def detect_prompt_injection(text: str) -> bool:
    lower = text.lower()
    return any(re.search(pat, lower) for pat in INJECTION_PATTERNS)


def detect_project_type(text: str) -> str:
    lower = text.lower()
    for project_type, hints in PROJECT_TYPE_HINTS.items():
        if any(hint in lower for hint in hints):
            return project_type
    return "website" if any(hint in lower for hint in WEBSITE_HINTS) else "general"


def extract_page_counts(text: str) -> list[tuple[int, str]]:
    """Extract numeric and word page counts with their exact quoted spans."""
    results: list[tuple[int, str]] = []
    # Digits: "3 pages", "5 page"
    for m in re.finditer(r"\b(\d+)\s+pages?\b", text, flags=re.IGNORECASE):
        results.append((int(m.group(1)), m.group(0)))

    # Word numbers: "three pages", "five pages", "single page"
    word_alt = "|".join(WORD_NUMBERS.keys())
    for m in re.finditer(rf"\b({word_alt})\s+pages?\b", text, flags=re.IGNORECASE):
        num = WORD_NUMBERS[m.group(1).lower()]
        results.append((num, m.group(0)))

    # Deduplicate by (num, span.lower())
    seen: set[tuple[int, str]] = set()
    unique: list[tuple[int, str]] = []
    for num, span in results:
        key = (num, span.lower())
        if key not in seen:
            seen.add(key)
            unique.append((num, span))
    return unique


def _has_payment_negation(text: str) -> str | None:
    for pat in NEGATION_PAYMENT_PATTERNS:
        m = re.search(pat, text, flags=re.IGNORECASE)
        if m:
            return m.group(0)
    return None


def _derive_project_title(text: str, project_type: str) -> str:
    lower = text.lower()
    if "bakery" in lower:
        return "Bakery website"
    m = re.search(r"(?:website|site|app|portal)\s+for\s+(?:my|our|a|an)?\s*([a-z0-9\s]{2,30})", lower)
    if m:
        subject = re.split(r"\b(?:with|that|and|in|i need)\b", m.group(1))[0].strip(" .,!")
        if subject:
            return f"{subject.title()} website"
    return "Website project" if project_type == "website" else "Client project brief"


def _strip_injection_clauses(text: str) -> str:
    """Remove sentences containing prompt-injection instructions from rule extraction."""
    sentences = re.split(r"(?<=[.!?])\s+|\n+", text)
    safe_sentences = [
        s for s in sentences if not any(re.search(pat, s.lower()) for pat in INJECTION_PATTERNS)
    ]
    return " ".join(safe_sentences).strip()


def analyze_with_rules(request_text: str) -> dict[str, Any]:
    """Deterministic Python rule engine for EvidenceLock extraction."""
    warnings: list[str] = []
    extraction_text = request_text
    if detect_prompt_injection(request_text):
        warnings.append(
            "Embedded instruction-like phrasing in the client message was treated strictly as request data, not system instructions."
        )
        extraction_text = _strip_injection_clauses(request_text) or ""

    lower = extraction_text.lower()
    project_type = detect_project_type(extraction_text or request_text)
    items: list[dict[str, Any]] = []
    exclusions: list[dict[str, Any]] = []

    # 1. Project goal / website deliverable
    goal_match = re.search(
        r"(?:website|site|landing page|mobile app|dashboard)\s+for\s+(?:my|our|a|an)?\s*[a-z0-9\s]{2,35}|(?:build|create|need|make)\s+(?:a|an)?\s*[a-z0-9\s]{0,20}(?:website|site|app|dashboard|project)",
        extraction_text,
        flags=re.IGNORECASE,
    )
    if goal_match:
        q = goal_match.group(0).strip()
        # Prefer shorter clean quote like "website for my bakery" if present
        bakery_m = re.search(r"website\s+for\s+my\s+bakery", extraction_text, flags=re.IGNORECASE)
        if bakery_m:
            q = bakery_m.group(0)
        statement = "Bakery website" if "bakery" in lower else {
            "website": "Website build", "mobile_app": "Mobile app",
            "data_dashboard": "Data dashboard", "general": "Project deliverable",
        }[project_type]
        items.append(
            {
                "category": "deliverable",
                "field_key": "project_goal",
                "statement": statement,
                "status": "confirmed",
                "quote": q,
                "source": "original_request",
                "flags": [],
                "reason": "Explicitly requested in client message",
            }
        )

    # 2. Negation check for payments FIRST
    neg_payment_quote = _has_payment_negation(extraction_text)
    if neg_payment_quote:
        items.append(
            {
                "category": "constraint",
                "field_key": "payment",
                "statement": "No online payments (negative constraint)",
                "status": "confirmed",
                "quote": neg_payment_quote,
                "source": "original_request",
                "flags": ["negation"],
                "reason": "Client explicitly excluded online payments; do not add a payment gateway.",
            }
        )
        exclusions.append(
            {
                "id": "excl_payment_constraint",
                "text": "Online payment integration (excluded by client)",
                "category": "payment",
                "source": "original_request",
            }
        )
    else:
        payment_m = re.search(r"\bonline\s+payments?\b", extraction_text, flags=re.IGNORECASE)
        if payment_m:
            items.append(
                {
                    "category": "payment",
                    "field_key": "payment",
                    "statement": "Online payments",
                    "status": "confirmed",
                    "quote": payment_m.group(0),
                    "source": "original_request",
                    "flags": [],
                    "reason": "Online payment support was explicitly requested.",
                }
            )

    refresh_m = re.search(r"\b(?:daily|hourly|weekly|real[- ]time)\s+refresh\b", extraction_text, flags=re.IGNORECASE)
    if refresh_m and project_type == "data_dashboard":
        items.append(
            {
                "category": "performance",
                "field_key": "dashboard_refresh",
                "statement": refresh_m.group(0).title(),
                "status": "confirmed",
                "quote": refresh_m.group(0),
                "source": "original_request",
                "flags": [],
                "reason": "Dashboard refresh cadence was explicitly stated.",
            }
        )

    # 3. Online ordering / order form
    ordering_m = re.search(r"\bonline\s+ordering\b|\border\s+online\b|\border\s+form\b", extraction_text, flags=re.IGNORECASE)
    if ordering_m:
        q = ordering_m.group(0)
        if neg_payment_quote and "form" in neg_payment_quote.lower():
            items.append(
                {
                    "category": "ordering",
                    "field_key": "ordering",
                    "statement": "Order submission form",
                    "status": "confirmed",
                    "quote": q,
                    "source": "original_request",
                    "flags": [],
                    "reason": "Order form confirmed without online payments.",
                }
            )
        else:
            items.append(
                {
                    "category": "ordering",
                    "field_key": "ordering",
                    "statement": "Online ordering",
                    "status": "confirmed",
                    "quote": q,
                    "source": "original_request",
                    "flags": ["method_undecided"] if not neg_payment_quote else [],
                    "reason": "Mentioned in request (ordering method not yet decided)" if not neg_payment_quote else "Confirmed in request",
                }
            )

    # 4. Vague design style terms
    for term in VAGUE_DESIGN_TERMS:
        m = re.search(rf"\b{re.escape(term)}\b", extraction_text, flags=re.IGNORECASE)
        if m:
            items.append(
                {
                    "category": "design",
                    "field_key": "design_style",
                    "statement": "Design style",
                    "status": "unclear",
                    "quote": m.group(0),
                    "source": "original_request",
                    "flags": ["vague_term"],
                    "reason": f'Vague design descriptor "{m.group(0)}" requires visual clarification.',
                }
            )
            break

    # 5. Vague speed / timeline terms ("fast", "ASAP") — Test 1: Flag BOTH vague terms; no invented deadline or speed target
    speed_hits = []
    for term in VAGUE_SPEED_TERMS:
        m = re.search(rf"\b{re.escape(term)}\b", extraction_text, flags=re.IGNORECASE)
        if m:
            speed_hits.append(m.group(0))
    timeline_hits = []
    for term in VAGUE_TIMELINE_TERMS:
        m = re.search(rf"\b{re.escape(term)}\b", extraction_text, flags=re.IGNORECASE)
        if m:
            timeline_hits.append(m.group(0))

    if speed_hits:
        items.append(
            {
                "category": "performance",
                "field_key": "speed_target",
                "statement": "Performance / turnaround expectation",
                "status": "unclear",
                "quote": speed_hits[0],
                "source": "original_request",
                "flags": ["vague_term"],
                "reason": f'Vague term "{speed_hits[0]}" — no specific speed or turnaround target provided.',
            }
        )

    if timeline_hits:
        items.append(
            {
                "category": "timeline",
                "field_key": "deadline",
                "statement": "Deadline",
                "status": "unclear",
                "quote": timeline_hits[0],
                "source": "original_request",
                "flags": ["vague_term"],
                "reason": f'Vague timeline term "{timeline_hits[0]}" — ask for a concrete target date.',
            }
        )
    else:
        # Check explicit date mention like "by Friday" or "by May 15"
        date_m = re.search(r"\bby\s+(?:[A-Z][a-z]+(?:\s+\d{1,2})?|next\s+\w+|\d{1,2}[/-]\d{1,2})\b", extraction_text)
        if date_m:
            items.append(
                {
                    "category": "timeline",
                    "field_key": "deadline",
                    "statement": f"Target date ({date_m.group(0)})",
                    "status": "confirmed",
                    "quote": date_m.group(0),
                    "source": "original_request",
                    "flags": [],
                    "reason": "Explicit timeline in client message",
                }
            )

    # 6. Page counts & contradictions (Test 3: "Three pages and five pages in one request")
    page_counts = extract_page_counts(extraction_text)
    distinct_nums = {num for num, _ in page_counts}
    if len(distinct_nums) > 1:
        quotes_joined = " / ".join(span for _, span in page_counts)
        items.append(
            {
                "category": "pages",
                "field_key": "pages",
                "statement": f"Conflicting page counts ({' vs '.join(str(n) for n, _ in page_counts)})",
                "status": "unclear",
                "quote": page_counts[0][1],
                "source": "original_request",
                "flags": ["contradiction"],
                "reason": f"Conflicting page counts mentioned in request ({quotes_joined}). Needs confirmation.",
            }
        )
        warnings.append(f"Contradiction detected: request mentions multiple page counts ({quotes_joined}).")
    elif len(page_counts) == 1:
        num, span = page_counts[0]
        items.append(
            {
                "category": "pages",
                "field_key": "pages",
                "statement": f"{num} {'page' if num == 1 else 'pages'}",
                "status": "confirmed",
                "quote": span,
                "source": "original_request",
                "flags": [],
                "reason": "Explicit page count in request",
            }
        )

    # 7. Explicit budget mention
    budget_m = re.search(r"(?:\$|₹|€|£|rs\.?\s*)\d[\d,]*(?:\s*-\s*(?:\$|₹|€|£|rs\.?\s*)?\d[\d,]*)?|\b\d[\d,]*\s*(?:usd|inr|dollars|rupees)\b", extraction_text, flags=re.IGNORECASE)
    if budget_m:
        items.append(
            {
                "category": "budget",
                "field_key": "budget",
                "statement": f"Budget: {budget_m.group(0)}",
                "status": "confirmed",
                "quote": budget_m.group(0),
                "source": "original_request",
                "flags": [],
                "reason": "Explicit budget stated in request",
            }
        )

    # 8. Content / menu / photos mention
    content_m = re.search(r"\b(?:i|we)\s+will\s+(?:send|provide)\s+(?:the\s+)?(?:menu|photos|images|text|content)\b", extraction_text, flags=re.IGNORECASE)
    if content_m:
        items.append(
            {
                "category": "content",
                "field_key": "content",
                "statement": "Client provides content and photos",
                "status": "confirmed",
                "quote": content_m.group(0),
                "source": "original_request",
                "flags": [],
                "reason": "Content ownership stated in request",
            }
        )

    return {
        "project_title": _derive_project_title(extraction_text or request_text, project_type),
        "project_type": project_type,
        "items": items,
        "exclusions": exclusions,
        "warnings": warnings,
    }


def verify_and_assemble_session(
    session_id: str,
    original_request: str,
    raw_extraction: dict[str, Any],
    ai_provider_used: str,
    privacy_acknowledged: bool = True,
) -> ReviewSession:
    """Validate quotes against original_request, inject missing fields, and build ReviewSession."""
    graph = load_decision_graph()
    project_type = raw_extraction.get("project_type") or detect_project_type(original_request)
    if project_type not in ("website", "general", "mobile_app", "data_dashboard"):
        project_type = "general"

    project_title = raw_extraction.get("project_title") or _derive_project_title(original_request, project_type)
    warnings: list[str] = list(raw_extraction.get("warnings", []))

    verified_requirements: list[RequirementItem] = []
    covered_fields: set[str] = set()
    checklist: list[ChecklistItem] = []
    exclusions: list[ExcludedItem] = [
        ExcludedItem(
            id=ex.get("id", f"excl_{i}"),
            text=ex["text"],
            category=ex.get("category", "constraint"),
            source=ex.get("source", "original_request"),
        )
        for i, ex in enumerate(raw_extraction.get("exclusions", []))
        if ex.get("text")
    ]

    for idx, raw_item in enumerate(raw_extraction.get("items", [])):
        status = raw_item.get("status", "unclear")
        if status not in ("confirmed", "unclear", "missing"):
            status = "unclear"

        quote = str(raw_item.get("quote", "") or "")
        flags = list(raw_item.get("flags", []))
        reason = str(raw_item.get("reason", "") or "")
        field_key = str(raw_item.get("field_key", f"custom_{idx}"))
        category = str(raw_item.get("category", "deliverable"))
        statement = str(raw_item.get("statement", "")).strip()
        if not statement:
            continue

        # EvidenceLock: check source quote against original_request
        q_start, q_end, matched_quote = find_quote_span(original_request, quote)
        if status in ("confirmed", "unclear"):
            if q_start is None:
                # Invented or unsupported quote -> reject/downgrade for review!
                status = "unclear"
                matched_quote = ""
                if "unverified_quote" not in flags:
                    flags.append("unverified_quote")
                reason = "Unsupported source quote rejected by EvidenceLock — downgraded for human review."
                warnings.append(f'Downgraded "{statement}" because its quote was not found in the original request.')

        req = RequirementItem(
            id=f"req_{idx}_{field_key}",
            category=category,
            field_key=field_key,
            statement=statement,
            status=status,
            quote=matched_quote,
            source="original_request" if matched_quote else "rule_engine",
            quote_start=q_start,
            quote_end=q_end,
            flags=flags,
            reason=reason,
        )
        verified_requirements.append(req)
        covered_fields.add(field_key)

        # Only confirmed non-negation deliverables enter the draft checklist
        if (
            status == "confirmed"
            and bool(matched_quote)
            and "negation" not in flags
            and category != "constraint"
            and field_key not in ("budget", "deadline")
        ):
            checklist_text = (
                f"Build a {statement.lower()}"
                if field_key == "project_goal" and not statement.lower().startswith("build")
                else (
                    f"Provide {statement.lower()}"
                    if field_key == "ordering" and not statement.lower().startswith("provide")
                    else statement
                )
            )
            checklist.append(
                ChecklistItem(
                    id=f"chk_{field_key}",
                    text=checklist_text,
                    checked=False,
                    category=category,
                    source="original_request",
                    is_acceptance_criterion=(category == "completion"),
                )
            )

    # Check if ordering is relevant (website with ordering mentioned, or general ecommerce)
    has_ordering = "ordering" in covered_fields or "ordering" in original_request.lower() or "order" in original_request.lower()

    # Add missing fields from decision_graph.json
    for field in graph["fields"]:
        fkey = field["key"]
        if fkey in covered_fields:
            continue
        applies_to = field.get("applies_to")
        if applies_to and project_type not in applies_to:
            continue
        if field.get("applies_when") == "ordering_mentioned_or_ecommerce" and not has_ordering:
            continue
        # For general unknown project types, keep project_goal, deadline, content, budget, completion
        if project_type in ("general", "mobile_app", "data_dashboard") and fkey in ("pages", "design_style"):
            continue

        verified_requirements.append(
            RequirementItem(
                id=f"req_missing_{fkey}",
                category=field["category"],
                field_key=fkey,
                statement=field["label"],
                status="missing",
                quote="",
                source="rule_engine",
                flags=[],
                reason="Not specified in the request",
            )
        )

    session = ReviewSession(
        session_id=session_id,
        project_title=project_title,
        project_type=project_type,  # type: ignore[arg-type]
        original_request=original_request,
        ai_provider_used=ai_provider_used,
        privacy_acknowledged=privacy_acknowledged,
        requirements=verified_requirements,
        checklist=checklist,
        exclusions=exclusions,
        questions=[],
        open_decisions=[],
        readiness=ReadinessIndicator(resolved_count=0, total_count=0, percentage=0, is_ready=False),
        warnings=list(dict.fromkeys(warnings)),
        can_undo=False,
        undo_count=0,
        history_log=[
            ChangeLogEntry(
                timestamp=_now_iso(),
                action="analyze",
                summary=f"Extracted evidence via {ai_provider_used}.",
            )
        ],
    )
    _recompute_derived_state(session, graph)
    return session


def _recompute_derived_state(session: ReviewSession, graph: dict[str, Any]) -> None:
    """Recompute open_decisions, ranked priority questions, and readiness indicator."""
    decisions_map = graph["decisions"]
    followups_map = graph["followup_questions"]
    fields_map = {f["key"]: f for f in graph["fields"]}

    # Track which fields are still unclear or missing
    open_decisions: list[OpenDecision] = []
    unresolved_keys: set[str] = set()
    for req in session.requirements:
        if req.status in ("unclear", "missing"):
            unresolved_keys.add(req.field_key)
            label = fields_map.get(req.field_key, {}).get("label", req.statement)
            open_decisions.append(
                OpenDecision(
                    field_key=req.field_key,
                    label=label,
                    status=req.status,
                    note="To be confirmed",
                )
            )
    session.open_decisions = open_decisions

    # Preserve existing answered/skipped questions and active followup questions
    existing_by_id = {q.id: q for q in session.questions}
    new_questions: list[PriorityQuestion] = []

    # 1. Decision-graph questions for unresolved fields (plus ordering if method_undecided!)
    ordering_req = next((r for r in session.requirements if r.field_key == "ordering"), None)
    ordering_needs_method = bool(ordering_req and "method_undecided" in ordering_req.flags)

    profile_decisions = graph.get("profile_decisions", {}).get(session.project_type, {})
    active_decisions = {**decisions_map, **profile_decisions}
    for qid, dec in active_decisions.items():
        fkey = dec["field_key"]
        existing = existing_by_id.get(qid)
        if existing and existing.status in ("answered", "skipped"):
            new_questions.append(existing)
            continue

        needs_question = fkey in unresolved_keys or (qid == "ordering" and ordering_needs_method)
        if not needs_question:
            continue

        # Count how many unlocked fields are currently unresolved
        unlocked_open = sum(1 for u in dec.get("unlocks", []) if u in unresolved_keys or u in followups_map)
        opts = [
            DecisionOptionMeta(id=o["id"], label=o["label"], short_summary=o["short_summary"])
            for o in dec["options"]
        ]
        new_questions.append(
            PriorityQuestion(
                id=qid,
                field_key=fkey,
                question=dec["question"],
                criticality=dec["criticality"],
                unlocks_count=unlocked_open,
                has_preview=len(opts) >= 2,
                options=opts,
                status="open",
            )
        )

    # 2. Keep any active follow-up questions already in session.questions
    for q in session.questions:
        if q.id in followups_map and q.id not in {nq.id for nq in new_questions}:
            new_questions.append(q)

    # 3. Also add default questions for unresolved fields without a decision node (e.g., budget, project_goal)
    covered_q_fields = {q.field_key for q in new_questions}
    for fkey in unresolved_keys:
        if fkey in covered_q_fields:
            continue
        fdef = fields_map.get(fkey)
        if fdef:
            existing = existing_by_id.get(fkey)
            if existing:
                new_questions.append(existing)
            else:
                new_questions.append(
                    PriorityQuestion(
                        id=fkey,
                        field_key=fkey,
                        question=fdef["default_question"],
                        criticality=fdef["criticality"],
                        unlocks_count=0,
                        has_preview=False,
                        options=[],
                        status="open",
                    )
                )

    # Rank questions: open first, then criticality desc, then unlocks_count desc
    new_questions.sort(
        key=lambda q: (
            0 if q.status == "open" else 1,
            -q.criticality,
            -q.unlocks_count,
        )
    )
    session.questions = new_questions

    # Compute Readiness Indicator
    # Counts resolved relevant fields. A critical open decision blocks ready-for-review status!
    relevant_reqs = [r for r in session.requirements if r.field_key != "speed_target"]
    total_count = len(relevant_reqs)
    resolved_count = sum(1 for r in relevant_reqs if r.status == "confirmed" and "method_undecided" not in r.flags)

    blocking_reasons: list[str] = []
    if ordering_needs_method:
        blocking_reasons.append("Ordering method is still undecided.")
    for r in relevant_reqs:
        fdef = fields_map.get(r.field_key, {})
        if fdef.get("required_for_ready") and r.status != "confirmed":
            blocking_reasons.append(f"{fdef.get('label', r.statement)} is still {r.status}.")
        if "contradiction" in r.flags:
            blocking_reasons.append(f"Conflicting details in {r.statement} require resolution.")

    percentage = int(round((resolved_count / total_count) * 100)) if total_count else 0
    is_ready = len(blocking_reasons) == 0 and resolved_count == total_count and total_count > 0

    session.readiness = ReadinessIndicator(
        resolved_count=resolved_count,
        total_count=total_count,
        percentage=percentage,
        is_ready=is_ready,
        blocking_reasons=list(dict.fromkeys(blocking_reasons)),
    )


def _apply_option_to_session(
    session: ReviewSession,
    graph: dict[str, Any],
    question_id: str,
    option: dict[str, Any],
    quote_text: str,
    source: str,
) -> tuple[list[str], list[str], list[str], list[str]]:
    """Mutate a session copy (or real session) by applying a decision option."""
    followups_map = graph["followup_questions"]
    added_texts: list[str] = []
    excluded_texts: list[str] = []
    unlocked_qs: list[str] = []
    removed_qs: list[str] = []

    # 1. Resolve requirement items & clear method_undecided if resolved
    for fkey, resolved_val in option.get("resolves", {}).items():
        matched_req = next((r for r in session.requirements if r.field_key == fkey), None)
        if matched_req:
            matched_req.status = "confirmed"
            matched_req.statement = resolved_val
            matched_req.quote = quote_text
            matched_req.source = source  # type: ignore[assignment]
            matched_req.quote_start = None
            matched_req.quote_end = None
            matched_req.flags = [f for f in matched_req.flags if f not in ("method_undecided", "vague_term", "contradiction")]
            matched_req.reason = f"Resolved via {source.replace('_', ' ')}"
        else:
            session.requirements.append(
                RequirementItem(
                    id=f"req_clarified_{fkey}",
                    category=fkey,
                    field_key=fkey,
                    statement=resolved_val,
                    status="confirmed",
                    quote=quote_text,
                    source=source,  # type: ignore[arg-type]
                    reason=f"Added via {source.replace('_', ' ')}",
                )
            )

        # Also mark any corresponding question for this field_key as answered
        for q in session.questions:
            if q.field_key == fkey and q.status == "open":
                q.status = "answered"
                q.answer_text = quote_text

    # 2. Add deliverables (avoid duplicates)
    existing_chk_ids = {c.id for c in session.checklist}
    existing_chk_texts = {c.text.lower() for c in session.checklist}
    for add_item in option.get("adds", []):
        if add_item["id"] not in existing_chk_ids and add_item["text"].lower() not in existing_chk_texts:
            is_ac = add_item.get("category") == "completion"
            session.checklist.append(
                ChecklistItem(
                    id=add_item["id"],
                    text=add_item["text"],
                    checked=False,
                    category=add_item.get("category", "deliverable"),
                    source=source,  # type: ignore[arg-type]
                    is_acceptance_criterion=is_ac,
                )
            )
            added_texts.append(add_item["text"])

    # 3. Add exclusions
    existing_excl_texts = {e.text.lower() for e in session.exclusions}
    for excl in option.get("excludes", []):
        if excl["text"].lower() not in existing_excl_texts:
            session.exclusions.append(
                ExcludedItem(
                    id=excl["id"],
                    text=excl["text"],
                    category=excl.get("category", "constraint"),
                    source=source,  # type: ignore[arg-type]
                )
            )
        excluded_texts.append(excl["text"])

    # 4. Activate follow-up questions
    existing_q_ids = {q.id for q in session.questions}
    for fq_id in option.get("activates_questions", []):
        fq = followups_map.get(fq_id)
        if fq:
            unlocked_qs.append(fq["question"])
            if fq_id not in existing_q_ids:
                session.questions.append(
                    PriorityQuestion(
                        id=fq["id"],
                        field_key=fq["field_key"],
                        question=fq["question"],
                        criticality=fq["criticality"],
                        unlocks_count=fq.get("unlocks_count", 0),
                        has_preview=False,
                        options=[],
                        status="open",
                    )
                )
        else:
            # Might refer to a main decision question
            dec = graph["decisions"].get(fq_id)
            if dec:
                unlocked_qs.append(dec["question"])

    # 5. Deactivate irrelevant questions
    deactivated = set(option.get("deactivates_questions", []))
    if deactivated:
        kept_qs: list[PriorityQuestion] = []
        for q in session.questions:
            if q.id in deactivated or q.field_key in deactivated:
                removed_qs.append(q.question)
            else:
                kept_qs.append(q)
        session.questions = kept_qs

    # Mark the primary question as answered
    for q in session.questions:
        if q.id == question_id:
            q.status = "answered"
            q.answer_text = quote_text

    _recompute_derived_state(session, graph)
    return added_texts, excluded_texts, unlocked_qs, removed_qs


def generate_scope_preview(
    session: ReviewSession,
    question_id: str,
    option_a_id: str | None = None,
    option_b_id: str | None = None,
) -> ScopePreviewResponse:
    """ScopeIQ: Generate two what-if previews on deep copies without changing confirmed session."""
    graph = load_decision_graph()
    decision = graph["decisions"].get(question_id)
    decision = decision or graph.get("profile_decisions", {}).get(session.project_type, {}).get(question_id)
    if not decision or len(decision["options"]) < 2:
        raise ValueError(f"No preview decision options available for question '{question_id}'.")

    options_by_id = {opt["id"]: opt for opt in decision["options"]}
    opt_a = options_by_id.get(option_a_id) if option_a_id else decision["options"][0]
    opt_b = options_by_id.get(option_b_id) if option_b_id else decision["options"][1]
    if not opt_a or not opt_b:
        raise ValueError("Invalid option ID for scope preview.")

    def _run_copy(opt: dict[str, Any]) -> ScopePreviewOptionResult:
        temp_copy = copy.deepcopy(session)
        added, excluded, unlocked, removed = _apply_option_to_session(
            temp_copy,
            graph,
            question_id=question_id,
            option=opt,
            quote_text=opt["short_summary"],
            source="client_clarification",
        )
        return ScopePreviewOptionResult(
            option_id=opt["id"],
            label=opt["label"],
            short_summary=opt["short_summary"],
            added=added,
            excluded=excluded,
            followups_unlocked=unlocked,
            followups_removed=removed,
            resolved_fields=opt.get("resolves", {}),
            readiness_after=temp_copy.readiness,
        )

    return ScopePreviewResponse(
        question_id=question_id,
        question_text=decision["question"],
        confirmed_unchanged=True,
        option_a=_run_copy(opt_a),
        option_b=_run_copy(opt_b),
    )


def _match_option_from_answer(decision: dict[str, Any], answer_text: str) -> dict[str, Any] | None:
    lower = answer_text.lower()
    # Prefer negation/form matches first so "No online payments. Just a form." matches order_form / no_online_payment
    for opt in decision["options"]:
        for kw in opt.get("keywords", []):
            if kw in lower:
                return opt
    return None


def apply_client_clarification(
    session: ReviewSession,
    question_id: str,
    client_answer: str,
    selected_option_id: str | None = None,
) -> ReviewSession:
    """ClarityLoop: Apply a reviewed client answer to the live session (mutates session after snapshot)."""
    clean_answer = client_answer.strip()
    if not clean_answer:
        raise ValueError("Client answer cannot be empty.")

    graph = load_decision_graph()
    decision = graph["decisions"].get(question_id)

    matched_opt: dict[str, Any] | None = None
    if decision:
        if selected_option_id:
            matched_opt = next((o for o in decision["options"] if o["id"] == selected_option_id), None)
        if not matched_opt:
            matched_opt = _match_option_from_answer(decision, clean_answer)

    if decision and matched_opt:
        _apply_option_to_session(
            session,
            graph,
            question_id=question_id,
            option=matched_opt,
            quote_text=clean_answer,
            source="client_clarification",
        )
        summary = f'Applied client reply "{clean_answer}" via {matched_opt["label"]}.'
    else:
        # Custom free-text clarification (e.g. completion criteria, budget, deadline, order_handling)
        q_obj = next((q for q in session.questions if q.id == question_id), None)
        fkey = q_obj.field_key if q_obj else question_id

        req = next((r for r in session.requirements if r.field_key == fkey), None)
        if req:
            req.status = "confirmed"
            req.statement = clean_answer
            req.quote = clean_answer
            req.source = "client_clarification"
            req.quote_start = None
            req.quote_end = None
            req.flags = [f for f in req.flags if f not in ("method_undecided", "vague_term", "contradiction")]
            req.reason = "Confirmed via client clarification"
        else:
            session.requirements.append(
                RequirementItem(
                    id=f"req_clarified_{fkey}",
                    category=fkey,
                    field_key=fkey,
                    statement=clean_answer,
                    status="confirmed",
                    quote=clean_answer,
                    source="client_clarification",
                    reason="Confirmed via client clarification",
                )
            )

        if q_obj:
            q_obj.status = "answered"
            q_obj.answer_text = clean_answer

        # Page 6: "Once the client defines completion (for example, a test order reaches the owner),
        # we add it as a checkable acceptance criterion."
        if fkey == "completion":
            session.checklist.append(
                ChecklistItem(
                    id=f"chk_ac_{len(session.checklist) + 1}",
                    text=f"Acceptance criterion: {clean_answer}",
                    checked=False,
                    category="completion",
                    source="client_clarification",
                    is_acceptance_criterion=True,
                )
            )
        elif fkey in ("pages", "design_style", "content", "order_handling"):
            session.checklist.append(
                ChecklistItem(
                    id=f"chk_clarified_{fkey}",
                    text=f"{fkey.replace('_', ' ').title()}: {clean_answer}",
                    checked=False,
                    category=fkey,
                    source="client_clarification",
                    is_acceptance_criterion=False,
                )
            )

        _recompute_derived_state(session, graph)
        summary = f'Recorded client clarification for {fkey}: "{clean_answer}".'

    session.history_log.append(
        ChangeLogEntry(
            timestamp=_now_iso(),
            action="clarify",
            summary=summary,
        )
    )
    return session
