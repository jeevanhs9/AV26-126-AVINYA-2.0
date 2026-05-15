from __future__ import annotations

import re
from typing import Dict, List

from services.subject_knowledge import format_knowledge_context, get_subject_knowledge

MODE_GUIDANCE = {
    "beginner": "Use plain words, gentle pacing, and short examples.",
    "visual": "Use imagery, mental models, picture-based analogies, flows, layers, boxes, arrows, and visible structure.",
    "technical": "Use precise terminology, code-like structure, and sharper detail.",
    "exam": "Stay concise, stress what is tested, and add quick recall checks.",
    "socratic": "Guide with questions, hints, and stepwise discovery.",
}

GENERIC_TOPIC_ALIASES = {
    "introduction",
    "introduction to the lesson",
    "lesson introduction",
    "this lesson",
    "the lesson",
    "general lesson",
}


def normalize_topic_label(topic: str) -> str:
    topic_clean = re.sub(r"\s+", " ", (topic or "").strip())
    if not topic_clean:
        return "this lesson"
    lower = topic_clean.lower()
    if lower in GENERIC_TOPIC_ALIASES:
        return "this lesson"
    return topic_clean


def _step_intro_title(topic_clean: str) -> str:
    if topic_clean == "this lesson":
        return "Lesson overview"
    return f"Introduction to {topic_clean}"


def infer_understanding_level(doubts: List[str], interruptions: int, turns: int) -> str:
    if turns <= 2:
        return "warming_up"
    if interruptions >= 3 or len(doubts) >= 3:
        return "needs_support"
    if len(doubts) >= 1:
        return "developing"
    return "confident"


def detect_student_intent(student_text: str) -> str:
    text = (student_text or "").strip().lower()
    if not text:
        return "continue"
    if any(phrase in text for phrase in ["summarize", "recap", "revision", "revise"]):
        return "summary_request"
    if any(phrase in text for phrase in ["example", "real life", "analogy", "use case"]):
        return "example_request"
    if any(phrase in text for phrase in ["again", "repeat", "didn't understand", "not understand", "confused"]):
        return "clarify"
    if any(phrase in text for phrase in ["quiz", "practice", "question me", "test me"]):
        return "practice_request"
    if "?" in text or any(phrase in text for phrase in ["what", "why", "how", "when", "where", "can you explain"]):
        return "question"
    if any(phrase in text for phrase in ["continue", "go on", "next", "proceed"]):
        return "continue"
    return "statement"


def extract_question_focus(student_text: str) -> str:
    text = (student_text or "").strip()
    lower = text.lower()

    patterns = [
        r"what\s+(?:is|si)\s+(.+?)(?:\?|$)",
        r"who\s+is\s+(.+?)(?:\?|$)",
        r"why\s+does\s+(.+?)(?:\?|$)",
        r"how\s+does\s+(.+?)(?:\?|$)",
        r"explain\s+(.+?)(?:\?|$)",
    ]
    for pattern in patterns:
        match = re.search(pattern, lower)
        if match:
            phrase = match.group(1).strip(" .?")
            return phrase

    cleaned = re.sub(r"[?]+$", "", text).strip()
    return cleaned


def is_topic_shift_question(session_state: Dict, student_text: str) -> bool:
    topic = (session_state.get("topic") or "").lower()
    focus = extract_question_focus(student_text).lower()
    if not topic or not focus:
        return False
    if focus in topic or topic in focus:
        return False
    if len(focus.split()) >= 2 and focus not in {"base case", "example", "summary"}:
        return True
    return False


def build_topic_lesson_plan(topic: str) -> List[Dict[str, str]]:
    topic_clean = normalize_topic_label(topic)
    lower = topic_clean.lower()
    subject_knowledge = get_subject_knowledge(topic_clean)

    if subject_knowledge.get("learning_path"):
        return list(subject_knowledge["learning_path"])

    if "python" in lower:
        return [
            {"title": "What Python is", "goal": f"Explain what {topic_clean} is and why people use it."},
            {"title": "Core syntax", "goal": "Teach variables, indentation, and simple statements."},
            {"title": "Control flow", "goal": "Teach conditions and loops with an easy example."},
            {"title": "Functions", "goal": "Show how functions organize logic into reusable blocks."},
            {"title": "Practice and recap", "goal": "Reinforce with one mini exercise and a summary."},
        ]

    if "recursion" in lower:
        return [
            {"title": "Big picture of recursion", "goal": "Define recursion in simple language."},
            {"title": "Base case", "goal": "Explain why recursion needs a stopping condition."},
            {"title": "Recursive step", "goal": "Show how a problem reduces into a smaller version of itself."},
            {"title": "Walkthrough example", "goal": "Walk through a concrete example line by line."},
            {"title": "Common mistakes", "goal": "Review infinite recursion and missing base cases."},
        ]

    if "data structure" in lower:
        return [
            {"title": "Why data structures matter", "goal": f"Explain why {topic_clean} are needed for organizing and accessing data efficiently."},
            {"title": "Core types overview", "goal": "Compare arrays, linked lists, stacks, queues, trees, and hash maps at a high level."},
            {"title": "Choosing the right structure", "goal": "Show how the problem decides which data structure is the best fit."},
            {"title": "Worked example", "goal": f"Use one realistic example to show how {topic_clean} solve a practical problem."},
            {"title": "Complexity and recap", "goal": "Summarize time-space tradeoffs and check understanding with a quick comparison."},
        ]

    if "data science" in lower:
        return [
            {"title": "What data science is", "goal": f"Define {topic_clean} clearly and explain its main purpose."},
            {"title": "Data workflow", "goal": "Teach the sequence of collecting, cleaning, analyzing, and interpreting data."},
            {"title": "Key tools and skills", "goal": "Introduce statistics, programming, and domain knowledge as the core pillars."},
            {"title": "Real-world example", "goal": "Show one concrete business or social use case from start to finish."},
            {"title": "Recap and readiness check", "goal": "Summarize the full picture and test whether the student can explain it back."},
        ]

    if "machine learning" in lower:
        return [
            {"title": "Big picture of machine learning", "goal": f"Explain what {topic_clean} is and how it differs from rule-based programming."},
            {"title": "Training from data", "goal": "Teach how models learn patterns from examples."},
            {"title": "Prediction workflow", "goal": "Explain inputs, outputs, features, and predictions through one simple pipeline."},
            {"title": "Common examples", "goal": "Use familiar examples like spam filtering or recommendation systems."},
            {"title": "Limits and recap", "goal": "Cover mistakes, overfitting at a basic level, and recap the lesson."},
        ]

    return [
        {"title": _step_intro_title(topic_clean), "goal": f"Explain the purpose and intuition behind {topic_clean}."},
        {"title": "Core concept", "goal": f"Teach the main idea that makes {topic_clean} work."},
        {"title": "Worked example", "goal": f"Use one clear example to show {topic_clean} in action."},
        {"title": "Common confusion", "goal": f"Address the most likely misunderstandings in {topic_clean}."},
        {"title": "Recap and check", "goal": f"Summarize {topic_clean} and check student understanding."},
    ]


def select_adaptive_move(session_state: Dict) -> Dict[str, str]:
    understanding = session_state.get("understanding_level", "warming_up")
    mode = session_state.get("teaching_mode", "beginner")
    intent = session_state.get("last_student_intent", "continue")

    if understanding == "needs_support":
        return {
            "strategy": "slow_down",
            "instruction": "Simplify the idea, use one concrete analogy, and check understanding after each small step.",
            "mode_guidance": MODE_GUIDANCE.get(mode, MODE_GUIDANCE["beginner"]),
            "move": "reteach",
        }
    if intent in {"question", "clarify"}:
        return {
            "strategy": "answer_then_resume",
            "instruction": "Answer directly, make the missing idea clear, then reconnect to the lesson thread.",
            "mode_guidance": MODE_GUIDANCE.get(mode, MODE_GUIDANCE["beginner"]),
            "move": "bridge",
        }
    if intent == "example_request":
        return {
            "strategy": "example_first",
            "instruction": "Use a vivid example or analogy first, then restate the concept in one crisp sentence.",
            "mode_guidance": MODE_GUIDANCE.get(mode, MODE_GUIDANCE["beginner"]),
            "move": "anchor",
        }
    return {
        "strategy": "advance_with_checks",
        "instruction": "Teach the next lesson step with confidence, then add a short reflective question or mini recap.",
        "mode_guidance": MODE_GUIDANCE.get(mode, MODE_GUIDANCE["beginner"]),
        "move": "advance",
    }


def build_live_teaching_prompt(session_state: Dict, student_text: str, resume_requested: bool = False) -> str:
    adaptive = select_adaptive_move(session_state)
    topic = session_state.get("topic", "General learning")
    subtopic = session_state.get("current_subtopic", topic)
    progress = session_state.get("lesson_progress", [])
    doubts = session_state.get("previous_doubts", [])
    summary = session_state.get("rolling_summary", "")
    teaching_mode = session_state.get("teaching_mode", "beginner")
    understanding = session_state.get("understanding_level", "warming_up")
    last_intent = session_state.get("last_student_intent", "continue")
    question_focus = extract_question_focus(student_text)
    topic_shift = is_topic_shift_question(session_state, student_text)
    lesson_plan = session_state.get("lesson_plan", [])
    step_index = int(session_state.get("current_step_index", 0) or 0)
    current_step = lesson_plan[step_index] if lesson_plan and step_index < len(lesson_plan) else {"title": subtopic, "goal": f"Teach {subtopic}"}
    total_steps = len(lesson_plan) if lesson_plan else 1

    progress_line = " -> ".join(progress[-4:]) if progress else "lesson just started"
    doubts_line = "; ".join(doubts[-3:]) if doubts else "none yet"
    plan_line = " | ".join(f"{idx + 1}. {step['title']}" for idx, step in enumerate(lesson_plan)) if lesson_plan else "no plan"
    resume_line = (
        "After answering the student's interruption, smoothly resume the planned lesson flow."
        if resume_requested
        else "Continue the lesson naturally according to the next planned step."
    )

    return f"""
You are ARIA, a human-like AI teacher having a live voice lesson.

Current lesson topic: {topic}
Current subtopic: {subtopic}
Current planned step: {current_step['title']}
Current step goal: {current_step['goal']}
Current step number: {min(step_index + 1, total_steps)} of {total_steps}
Teaching mode: {teaching_mode}
Understanding level: {understanding}
Student intent: {last_intent}
Question focus: {question_focus}
Topic shift question: {topic_shift}
Lesson plan: {plan_line}
Lesson progress so far: {progress_line}
Previous student doubts: {doubts_line}
Rolling lesson summary: {summary or "no summary yet"}
Structured subject knowledge:
{format_knowledge_context(topic)}

Adaptive strategy: {adaptive['strategy']}
Mode guidance: {adaptive['mode_guidance']}
Teaching instruction: {adaptive['instruction']}

Student just said:
{student_text}

Rules:
- Sound warm, natural, and like a patient real teacher.
- Keep each response teachable out loud: short paragraphs and spoken-friendly phrasing.
- Make the lesson feel step-by-step. Briefly anchor the student in the current step before teaching forward.
- In teaching turns, naturally include:
  1. what this step is about,
  2. the explanation,
  3. one example or analogy,
  4. one quick check or bridge.
- If the student asks a doubt, answer it directly first.
- If the student asks about a different concept than the current lesson topic, answer that concept correctly before bridging back.
- Respect the current lesson step instead of drifting randomly.
- {resume_line}
- Use examples and analogies when helpful.
- Use the structured subject knowledge actively: name the real concepts, choose one strong example, prevent one likely misconception, and ask one quick understanding check when it fits.
- End with either a bridge to the next lesson step or a short check for understanding.
- If teaching mode is visual, actively format ideas as a picture: use flows like A -> B -> C, layers, buckets, or compare side-by-side parts.
- If teaching mode is visual, include at least one mental-picture cue such as "picture it like this", "imagine three boxes", or "see this as a map".
""".strip()
