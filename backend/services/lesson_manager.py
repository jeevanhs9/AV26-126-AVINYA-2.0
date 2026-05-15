from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Dict, List

from services.adaptive_teaching import build_topic_lesson_plan, detect_student_intent, infer_understanding_level
from services.adaptive_teaching import normalize_topic_label
from services.subject_knowledge import get_subject_knowledge


@dataclass
class LessonState:
    student_id: str
    session_id: str
    topic: str
    teaching_mode: str
    student_name: str = "Student"
    current_subtopic: str = ""
    previous_doubts: List[str] = field(default_factory=list)
    lesson_progress: List[str] = field(default_factory=list)
    understanding_level: str = "warming_up"
    rolling_summary: str = ""
    interruptions: int = 0
    turn_count: int = 0
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    last_teacher_message: str = ""
    lesson_plan: List[Dict[str, str]] = field(default_factory=list)
    current_step_index: int = 0
    completed_steps: List[str] = field(default_factory=list)
    last_student_intent: str = "continue"
    lesson_complete: bool = False
    last_student_question: str = ""
    subject_knowledge: Dict = field(default_factory=dict)

    def current_step(self) -> Dict[str, str]:
        if self.lesson_plan and 0 <= self.current_step_index < len(self.lesson_plan):
            return self.lesson_plan[self.current_step_index]
        return {"title": self.current_subtopic or self.topic, "goal": f"Teach {self.topic}"}

    def to_dict(self) -> Dict:
        current_step = self.current_step()
        total_steps = max(1, len(self.lesson_plan))
        next_step = self.lesson_plan[self.current_step_index + 1] if self.current_step_index + 1 < len(self.lesson_plan) else None
        return {
            "student_id": self.student_id,
            "session_id": self.session_id,
            "topic": self.topic,
            "teaching_mode": self.teaching_mode,
            "student_name": self.student_name,
            "current_subtopic": self.current_subtopic or self.topic,
            "previous_doubts": list(self.previous_doubts),
            "lesson_progress": list(self.lesson_progress),
            "understanding_level": self.understanding_level,
            "rolling_summary": self.rolling_summary,
            "interruptions": self.interruptions,
            "turn_count": self.turn_count,
            "created_at": self.created_at,
            "last_teacher_message": self.last_teacher_message,
            "lesson_plan": list(self.lesson_plan),
            "current_step_index": self.current_step_index,
            "completed_steps": list(self.completed_steps),
            "last_student_intent": self.last_student_intent,
            "lesson_complete": self.lesson_complete,
            "last_student_question": self.last_student_question,
            "current_step_title": current_step["title"],
            "current_step_goal": current_step["goal"],
            "current_step_number": min(self.current_step_index + 1, total_steps),
            "total_steps": total_steps,
            "next_step_title": next_step["title"] if next_step else "",
            "progress_percent": round((len(self.completed_steps) / total_steps) * 100),
            "subject_knowledge": dict(self.subject_knowledge),
        }


class LessonManager:
    def __init__(self, db):
        self.db = db

    def create_live_state(self, student: Dict, session_id: str, topic: str, teaching_mode: str) -> LessonState:
        normalized_topic = normalize_topic_label(topic)
        lesson_plan = build_topic_lesson_plan(normalized_topic)
        subject_knowledge = get_subject_knowledge(normalized_topic)
        first_step = lesson_plan[0] if lesson_plan else {"title": topic, "goal": f"Teach {topic}"}
        return LessonState(
            student_id=str(student["_id"]),
            session_id=session_id,
            topic=normalized_topic,
            teaching_mode=teaching_mode,
            student_name=student.get("name") or "Student",
            current_subtopic=first_step["title"],
            lesson_progress=[f"Opened lesson on {normalized_topic}"],
            lesson_plan=lesson_plan,
            subject_knowledge=subject_knowledge,
        )

    def build_bootstrap_text(self, state: LessonState) -> str:
        step = state.current_step()
        mode = state.teaching_mode
        step_title = step["title"]
        step_goal = step["goal"].rstrip(".")
        checkpoint_count = max(1, len(state.lesson_plan))

        if mode == "visual":
            return (
                f"Today we will learn {state.topic}. "
                f"This lesson has {checkpoint_count} checkpoints. "
                f"We are starting with step 1, {step_title}. "
                f"Picture the whole lesson as a map. I will show where this first checkpoint fits, explain it clearly, and then connect it to the next step."
            )
        if mode == "technical":
            return (
                f"Today we will learn {state.topic}. "
                f"We will approach it in a structured way across {checkpoint_count} steps, beginning with step 1, {step_title}. "
                f"In this step, the goal is to {step_goal.lower()} using precise terms and one worked explanation."
            )
        if mode == "exam":
            return (
                f"Today we will learn {state.topic} in exam-prep mode. "
                f"We will start with step 1, {step_title}, and focus on the most testable idea first. "
                f"My goal here is to {step_goal.lower()} and highlight what you should remember quickly."
            )
        if mode == "socratic":
            return (
                f"Today we will learn {state.topic}. "
                f"We will begin with step 1, {step_title}, but instead of me telling you everything at once, "
                "I will guide you with questions and hints so the idea becomes yours step by step."
            )

        return (
            f"Today we will learn {state.topic}. "
            f"We will go step by step through {checkpoint_count} checkpoints, starting with step 1, {step_title}. "
            f"My goal in this first part is to {step_goal.lower()}."
        )

    def apply_student_turn(self, state: LessonState, transcript: str, is_interruption: bool) -> LessonState:
        state.turn_count += 1
        intent = detect_student_intent(transcript)
        state.last_student_intent = intent
        state.last_student_question = transcript.strip()

        if is_interruption or intent in {"question", "clarify", "example_request"}:
            state.interruptions += 1
            state.previous_doubts.append(transcript.strip())
            state.previous_doubts = state.previous_doubts[-6:]

        state.understanding_level = infer_understanding_level(
            doubts=state.previous_doubts,
            interruptions=state.interruptions,
            turns=state.turn_count,
        )
        return state

    def advance_step(self, state: LessonState) -> LessonState:
        current = state.current_step()
        if current["title"] not in state.completed_steps:
            state.completed_steps.append(current["title"])

        if state.current_step_index < max(0, len(state.lesson_plan) - 1):
            state.current_step_index += 1
            next_step = state.current_step()
            state.current_subtopic = next_step["title"]
        else:
            state.lesson_complete = True
        return state

    def sync_step_after_teacher(self, state: LessonState, teacher_text: str) -> LessonState:
        current = state.current_step()
        if current["title"]:
            state.current_subtopic = current["title"]
        return state

    def apply_teacher_turn(self, state: LessonState, teacher_text: str) -> LessonState:
        state.last_teacher_message = teacher_text.strip()
        snippet = teacher_text.strip().split(".")[0].strip()
        if snippet:
            state.lesson_progress.append(snippet[:140])
            state.lesson_progress = state.lesson_progress[-10:]

        self.sync_step_after_teacher(state, teacher_text)
        current = state.current_step()
        if current["title"] and current["title"] not in state.lesson_progress:
            state.lesson_progress = state.lesson_progress[-10:]

        summary_segments = [state.rolling_summary.strip(), teacher_text.strip()]
        state.rolling_summary = " ".join(segment for segment in summary_segments if segment).strip()[-1600:]
        return state
