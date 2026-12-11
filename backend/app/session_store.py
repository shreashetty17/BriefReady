from __future__ import annotations

import copy
from dataclasses import dataclass, field

from .models import ReviewSession


@dataclass
class SessionRecord:
    current: ReviewSession
    undo_stack: list[ReviewSession] = field(default_factory=list)


class InMemorySessionStore:
    """Ephemeral in-memory session storage.

    Follows BriefReady privacy design: no permanent database or raw-message logs by default.
    """

    def __init__(self) -> None:
        self._sessions: dict[str, SessionRecord] = {}

    def save(self, session: ReviewSession) -> ReviewSession:
        self._sessions[session.session_id] = SessionRecord(current=copy.deepcopy(session))
        return session

    def get(self, session_id: str) -> ReviewSession | None:
        rec = self._sessions.get(session_id)
        if not rec:
            return None
        current = copy.deepcopy(rec.current)
        current.can_undo = len(rec.undo_stack) > 0
        current.undo_count = len(rec.undo_stack)
        return current

    def commit_with_undo(self, session_id: str, updated_session: ReviewSession) -> ReviewSession:
        rec = self._sessions.get(session_id)
        if not rec:
            raise KeyError(f"Session '{session_id}' not found.")
        rec.undo_stack.append(copy.deepcopy(rec.current))
        rec.current = copy.deepcopy(updated_session)
        rec.current.can_undo = True
        rec.current.undo_count = len(rec.undo_stack)
        return copy.deepcopy(rec.current)

    def undo(self, session_id: str) -> ReviewSession:
        rec = self._sessions.get(session_id)
        if not rec:
            raise KeyError(f"Session '{session_id}' not found.")
        if not rec.undo_stack:
            raise ValueError("No previous scope state to undo.")
        rec.current = rec.undo_stack.pop()
        rec.current.can_undo = len(rec.undo_stack) > 0
        rec.current.undo_count = len(rec.undo_stack)
        return copy.deepcopy(rec.current)

    def delete(self, session_id: str) -> None:
        self._sessions.pop(session_id, None)


session_store = InMemorySessionStore()
