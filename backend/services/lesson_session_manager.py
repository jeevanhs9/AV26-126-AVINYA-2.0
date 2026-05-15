"""
Lesson session manager: orchestrates per-turn teaching state, memory, and persistence hooks.
"""
from __future__ import annotations

from typing import Any, Dict, List

from services.conversation_memory import build_turn_memory, maybe_refresh_rolling_summary
from services.teaching_state import (
    StudentIntent,
    TeachingPhase,
    classify_student_intent,
    next_teaching_phase,
    prompt_phase_for_intent,
)


def default_session_fields() -> Dict[str, Any]:
    """New keys stored on Mongo session documents for richer tutoring."""
    return {
        "teaching_phase": TeachingPhase.INTRO.value,
        "last_student_intent": None,
        "lesson_progress_note": "",
        "session_memory_summary": "",
        "turn_count": 0,
    }


def ensure_session_extensions(session: Dict[str, Any]) -> Dict[str, Any]:
    """Fill missing keys on legacy session docs (mutates dict)."""
    for k, v in default_session_fields().items():
        session.setdefault(k, v)
    return session


class LessonSessionManager:
    """Coordinates intent, phase, and memory for one chat turn."""

    def __init__(self, db):
        self.db = db

    def prepare_turn(
        self,
        session: Dict[str, Any],
        student: Dict[str, Any],
        user_message: str,
        history_docs: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        ensure_session_extensions(session)

        intent = classify_student_intent(user_message)
        prev_intent_raw = session.get("last_student_intent")
        last_branching = prev_intent_raw in (
            StudentIntent.DOUBT.value,
            StudentIntent.INTERRUPTION.value,
            StudentIntent.NEW_DIRECTION.value,
        )

        try:
            stored_phase = TeachingPhase(session.get("teaching_phase") or TeachingPhase.INTRO.value)
        except ValueError:
            stored_phase = TeachingPhase.INTRO

        prompt_phase = prompt_phase_for_intent(intent, stored_phase, last_branching)
        memory = build_turn_memory(history_docs, student, session)

        resume = (session.get("lesson_progress_note") or "").strip() or (session.get("topic") or "this lesson")

        return {
            "intent": intent,
            "prompt_phase": prompt_phase,
            "memory": memory,
            "resume_context": resume,
            "stored_phase": stored_phase,
        }

    def persist_after_model_reply(
        self,
        session: Dict[str, Any],
        user_message: str,
        model_reply: str,
        intent: StudentIntent,
        stored_phase: TeachingPhase,
    ) -> Dict[str, Any]:
        """Update session document after a full exchange (user message already saved)."""
        ensure_session_extensions(session)
        turn_count = int(session.get("turn_count") or 0) + 1
        new_phase = next_teaching_phase(stored_phase, turn_count, intent)

        rolling = maybe_refresh_rolling_summary(session, user_message, model_reply, turn_count)

        note = (model_reply or "").strip().replace("\n", " ")
        if len(note) > 420:
            note = note[:419].rstrip() + "…"

        self.db.sessions.update_one(
            {"_id": session["_id"]},
            {"$set": {
                "teaching_phase": new_phase.value,
                "last_student_intent": intent.value,
                "lesson_progress_note": note,
                "session_memory_summary": rolling,
                "turn_count": turn_count,
            }},
        )
        return {"teaching_phase": new_phase.value, "turn_count": turn_count}
