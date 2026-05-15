"""
Teaching state machine and student intent classification for conversational tutoring.

Keeps logic deterministic and testable; the LLM receives explicit hints derived here.
"""
from __future__ import annotations

from enum import Enum


class StudentIntent(str, Enum):
    """What the learner is trying to do in this turn."""

    DOUBT = "doubt"
    INTERRUPTION = "interruption"
    UNDERSTANDING = "understanding"
    CONTINUE = "continue"
    NEW_DIRECTION = "new_direction"
    GENERAL = "general"


class TeachingPhase(str, Enum):
    """Coarse lesson lifecycle stored on the session (updated incrementally)."""

    INTRO = "intro"
    CORE = "core"
    RECAP = "recap"  # optional; may be set for wrap-up style prompts


_DOUBT_MARKERS = (
    "?",
    "what is ",
    "what are ",
    "what does ",
    "what do ",
    "why ",
    "how does ",
    "how do ",
    "how can ",
    "explain ",
    "meaning ",
    "define ",
    "confus",
    "don't understand",
    "dont understand",
    "not sure",
    "clarify",
    "example",
)

_INTERRUPTION_MARKERS = (
    "wait",
    "hold on",
    "one sec",
    "one moment",
    "stop",
    "sorry",
    "interrupt",
    "hang on",
    "slow down",
)

_UNDERSTANDING_MARKERS = (
    "got it",
    "makes sense",
    "i see",
    "understood",
    "clear now",
    "that helps",
    "thanks",
    "thank you",
    "i think i get",
)

_CONTINUE_MARKERS = (
    "continue",
    "go on",
    "keep going",
    "next",
    "proceed",
    "move on",
    "what's next",
    "whats next",
    "ok next",
    "yes next",
)

_NEW_DIRECTION_MARKERS = (
    "instead",
    "different topic",
    "new topic",
    "switch to",
    "can we learn",
    "let's learn",
    "lets learn",
    "change subject",
)


def classify_student_intent(text: str) -> StudentIntent:
    """Lightweight heuristic classifier; tuned for tutoring interruptions."""
    t = (text or "").strip().lower()
    if not t:
        return StudentIntent.GENERAL

    if any(m in t for m in _INTERRUPTION_MARKERS):
        return StudentIntent.INTERRUPTION

    if any(m in t for m in _NEW_DIRECTION_MARKERS):
        return StudentIntent.NEW_DIRECTION

    if any(m in t for m in _UNDERSTANDING_MARKERS) and "?" not in t:
        return StudentIntent.UNDERSTANDING

    if any(m in t for m in _CONTINUE_MARKERS) and "?" not in t:
        return StudentIntent.CONTINUE

    if "?" in t:
        return StudentIntent.DOUBT
    if any(m in t for m in _DOUBT_MARKERS):
        return StudentIntent.DOUBT

    return StudentIntent.GENERAL


def prompt_phase_for_intent(
    intent: StudentIntent,
    session_phase: TeachingPhase,
    last_intent_was_branching: bool,
) -> str:
    """
    Returns a short label consumed by adaptive prompt generation
    (not necessarily equal to stored TeachingPhase).
    """
    if intent in (StudentIntent.DOUBT, StudentIntent.INTERRUPTION, StudentIntent.NEW_DIRECTION):
        return "doubt_branch"
    if intent == StudentIntent.CONTINUE and last_intent_was_branching:
        return "resume"
    if intent == StudentIntent.UNDERSTANDING and last_intent_was_branching:
        return "resume"
    if intent == StudentIntent.UNDERSTANDING:
        return "affirmation"
    if session_phase == TeachingPhase.INTRO:
        return "intro"
    if session_phase == TeachingPhase.RECAP:
        return "recap"
    return "core"


def next_teaching_phase(
    current: TeachingPhase,
    turn_count: int,
    intent: StudentIntent,
) -> TeachingPhase:
    """Advance stored session phase conservatively based on turn count and intent."""
    if intent == StudentIntent.NEW_DIRECTION:
        return TeachingPhase.INTRO

    if current == TeachingPhase.INTRO and turn_count >= 2:
        return TeachingPhase.CORE

    if current == TeachingPhase.RECAP:
        return TeachingPhase.RECAP

    if current == TeachingPhase.CORE:
        return TeachingPhase.CORE

    return current
