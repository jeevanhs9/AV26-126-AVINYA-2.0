"""
Conversation memory: short-term transcript shaping + long-term topic recall for prompts.

Designed to stay cheap (no extra LLM calls by default) and easy to extend
(e.g. periodic summarization, vector store) behind the same interface.
"""
from __future__ import annotations

from typing import Any, Dict, List

RECENT_MESSAGE_CAP = 14
_SNIPPET_MAX = 900


def _clip(text: str, max_len: int = _SNIPPET_MAX) -> str:
    t = (text or "").strip()
    if len(t) <= max_len:
        return t
    return t[: max_len - 1].rstrip() + "…"


def build_turn_memory(
    history_docs: List[Dict[str, Any]],
    student: Dict[str, Any],
    session: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Assemble structured memory for adaptive prompt generation.

    history_docs: Mongo message docs for this session, oldest-first.
    """
    progress = student.get("progress") or {}
    topics_prior = list(progress.get("topics_covered") or [])
    prefs = student.get("preferences") or {}
    interests = list(prefs.get("topics_of_interest") or [])

    session_topic = session.get("topic") or "General"
    concepts = list(session.get("concepts_taught") or [])
    rolling = (session.get("session_memory_summary") or "").strip()
    lesson_note = (session.get("lesson_progress_note") or "").strip()

    lines: List[str] = []
    for doc in history_docs[-RECENT_MESSAGE_CAP:]:
        role = doc.get("role")
        label = "Student" if role == "user" else "ARIA"
        lines.append(f"{label}: {_clip(doc.get('content') or '', 1200)}")

    return {
        "session_topic": session_topic,
        "recent_transcript": "\n".join(lines),
        "prior_topics_covered": topics_prior,
        "student_interests": interests,
        "session_concepts": concepts,
        "rolling_summary": rolling,
        "lesson_progress_note": lesson_note,
    }


def merge_topics_for_prompt(memory: Dict[str, Any]) -> str:
    """Human-readable line listing remembered topics (cross-session)."""
    prior = memory.get("prior_topics_covered") or []
    interests = memory.get("student_interests") or []
    merged = []
    for t in prior + interests:
        if t and t not in merged:
            merged.append(t)
    if not merged:
        return "None recorded yet — treat this learner as early-stage unless they say otherwise."
    return ", ".join(merged[:20])


def maybe_refresh_rolling_summary(
    session: Dict[str, Any],
    last_user: str,
    last_model: str,
    turn_count: int,
    every_n: int = 6,
) -> str:
    """
    Lightweight rolling summary without an LLM: appends compact anchors every N turns.
    Caller persists the returned string to the session.
    """
    prev = (session.get("session_memory_summary") or "").strip()
    if turn_count <= 0 or turn_count % every_n != 0:
        return prev

    anchor = f"Turn {turn_count}: student said «{_clip(last_user, 160)}»; you replied focusing on «{_clip(last_model, 220)}»."
    if not prev:
        return anchor
    combined = f"{prev} {anchor}"
    return _clip(combined, 1200)
