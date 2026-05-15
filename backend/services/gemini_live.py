from __future__ import annotations

import os
import re
from typing import Dict, List

try:
    from google import genai
except ImportError:  # pragma: no cover - optional dependency
    genai = None

from services.adaptive_teaching import (
    build_live_teaching_prompt,
    extract_question_focus,
    is_topic_shift_question,
    normalize_topic_label,
)
from services.subject_knowledge import get_subject_knowledge


VOICE_MODEL = os.getenv("GEMINI_LIVE_MODEL", "gemini-2.5-flash-native-audio-preview-12-2025")
TEXT_MODEL = os.getenv("GEMINI_TEXT_MODEL", "gemini-2.5-flash")


def split_for_voice(text: str) -> List[str]:
    cleaned = re.sub(r"\s+", " ", (text or "").strip())
    if not cleaned:
        return []
    parts = re.split(r"(?<=[.!?])\s+", cleaned)
    chunks: List[str] = []
    current = ""
    for part in parts:
        candidate = f"{current} {part}".strip() if current else part
        if len(candidate) > 180 and current:
            chunks.append(current)
            current = part
        else:
            current = candidate
    if current:
        chunks.append(current)
    return chunks


class GeminiLiveTeacher:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY", "")
        self.client = None
        if genai and self.api_key and "your_gemini_api_key" not in self.api_key:
            self.client = genai.Client(api_key=self.api_key)

    def is_live_ready(self) -> bool:
        return self.client is not None

    def generate_teacher_turn(
        self,
        student: Dict,
        lesson_state: Dict,
        conversation_history: List[Dict[str, str]],
        student_text: str,
        resume_requested: bool = False,
        forced_mode: str | None = None,
        original_student_text: str | None = None,
    ) -> Dict:
        intent = forced_mode or lesson_state.get("last_student_intent", "continue")
        prompt = self._build_generation_prompt(
            lesson_state,
            student_text,
            intent,
            resume_requested,
            original_student_text=original_student_text,
        )

        if self.client:
            try:
                response = self.client.models.generate_content(
                    model=TEXT_MODEL,
                    contents=prompt,
                )
                reply_text = (response.text or "").strip()
                if reply_text:
                    return {
                        "text": reply_text,
                        "chunks": split_for_voice(reply_text),
                        "provider": "gemini-live-compatible",
                        "voice_model": VOICE_MODEL,
                    }
            except Exception:
                pass

        fallback_text = self._offline_teacher_reply(student, lesson_state, student_text, resume_requested, intent)
        return {
            "text": fallback_text,
            "chunks": split_for_voice(fallback_text),
            "provider": "text-fallback",
            "voice_model": "browser-speech-synthesis",
        }

    def _build_generation_prompt(
        self,
        lesson_state: Dict,
        student_text: str,
        intent: str,
        resume_requested: bool,
        original_student_text: str | None = None,
    ) -> str:
        base = build_live_teaching_prompt(lesson_state, student_text, resume_requested=resume_requested)
        focus = extract_question_focus(student_text)
        topic_shift = is_topic_shift_question(lesson_state, student_text)
        original_block = ""
        if original_student_text and original_student_text.strip() and original_student_text.strip() != student_text.strip():
            original_block = (
                f"\nOriginal noisy student wording:\n{original_student_text.strip()}\n"
                f"Recovered intended wording:\n{student_text.strip()}\n"
            )

        if intent in {"question", "clarify", "example_request"} or topic_shift:
            return f"""{base}
{original_block}

Additional answering rules:
- First answer the student's actual question correctly and directly.
- Treat spelling mistakes, broken grammar, or missing words as normal student language and answer the intended meaning in clean English.
- If the question is outside the current lesson topic, treat it as a genuine concept question, not as the current lesson step.
- Give a definition first, then one simple example.
- If useful, add one sentence connecting it back to the active lesson topic.
- Do not pretend the question means the current step unless it truly does.
- Do not repeat the same sentence structure twice.
""".strip()

        return f"""{base}{original_block}

Extra style rules:
- Teach one step at a time and move forward naturally.
- Do not repeat the topic title again and again.
- If the stored topic name sounds generic or awkward, rewrite it in a natural way while keeping the meaning.
- Avoid reusing the same opening sentence from the previous turn.
""".strip()

    def _offline_teacher_reply(
        self,
        student: Dict,
        lesson_state: Dict,
        student_text: str,
        resume_requested: bool,
        intent: str,
    ) -> str:
        topic = lesson_state.get("topic", "this concept")
        topic = normalize_topic_label(topic)
        teaching_mode = lesson_state.get("teaching_mode", "beginner")
        subject_knowledge = get_subject_knowledge(topic)
        step_index = int(lesson_state.get("current_step_index", 0) or 0)
        plan = lesson_state.get("lesson_plan", [])
        current_step = plan[step_index] if plan and step_index < len(plan) else {"title": lesson_state.get("current_subtopic") or topic, "goal": f"Teach {topic}"}
        student_name = (student.get("name") or "student").split(" ")[0]
        understanding = lesson_state.get("understanding_level", "warming_up")
        lesson_complete = bool(lesson_state.get("lesson_complete"))
        question_focus = extract_question_focus(student_text)
        topic_shift = is_topic_shift_question(lesson_state, student_text)
        total_steps = len(plan) if plan else 1
        step_number = min(step_index + 1, total_steps)

        intro = f"{student_name}, "

        if lesson_complete:
            return self._style_output(
                teaching_mode,
                topic,
                current_step,
                (
                f"{intro}we have now covered the main arc of {topic}. "
                f"Let me summarize it simply. {topic} becomes easier when you break it into parts, connect each part to an example, and then practice with one small problem. "
                f"{self._knowledge_bridge(subject_knowledge, 'advanced')} "
                "A good next move would be a quick recap question or a short quiz to check what stayed clear."
                ),
                step_number=step_number,
                total_steps=total_steps,
            )

        if intent in {"question", "clarify", "example_request"} or topic_shift:
            focus_display = question_focus or student_text.strip()
            definition = self._definition_fallback(focus_display, subject_knowledge)
            bridge = (
                f" If you want, I can now connect {focus_display} back to our lesson on {topic}."
                if topic_shift
                else f" Now, coming back to our lesson on {topic}, we can continue from {current_step['title'].lower()}."
            )
            return self._style_output(
                teaching_mode,
                topic,
                current_step,
                f"{intro}{definition}{bridge}",
                question_focus=focus_display,
                step_number=step_number,
                total_steps=total_steps,
            )

        if intent == "summary_request":
            return self._style_output(
                teaching_mode,
                topic,
                current_step,
                (
                f"{intro}here is the recap so far. "
                f"We are learning {topic}, and right now the important step is {current_step['title'].lower()}. "
                f"The main point is {current_step['goal'].lower()}. "
                f"{self._knowledge_bridge(subject_knowledge, 'intermediate')} "
                "If this feels clear, the natural next move is to continue to the next layer with one guided example."
                ),
                step_number=step_number,
                total_steps=total_steps,
            )

        if intent == "practice_request":
            return self._style_output(
                teaching_mode,
                topic,
                current_step,
                (
                f"{intro}great idea. Let us do a tiny practice check on {current_step['title'].lower()}. "
                f"I would ask one short question that tests whether you understood this goal: {current_step['goal'].lower()}. "
                "After you answer, I would correct gently, fill the gap if needed, and then continue the lesson."
                ),
                step_number=step_number,
                total_steps=total_steps,
            )

        if understanding == "needs_support":
            return self._style_output(
                teaching_mode,
                topic,
                current_step,
                (
                f"{intro}let us slow this down. "
                f"Right now we are on {current_step['title'].lower()}, and the real goal is to {current_step['goal'].lower()}. "
                f"{self._knowledge_bridge(subject_knowledge, 'basic')} "
                "I will explain only one idea, then give one easy example, then ask a simple check question. "
                f"That way {topic} feels manageable instead of heavy."
                ),
                step_number=step_number,
                total_steps=total_steps,
            )

        bridge = (
            f" After that, we can move into the next step of {topic}."
            if len(plan) > step_index + 1
            else f" After that, we will wrap up the main lesson and do a quick recap."
        )

        return self._style_output(
            teaching_mode,
            topic,
            current_step,
            (
            f"{intro}we are now on {current_step['title'].lower()}. "
            f"In this step, my goal is to {current_step['goal'].rstrip('.').lower()}. "
            f"{self._knowledge_bridge(subject_knowledge, 'intermediate')} "
            "I will explain the idea clearly, connect it to one example, and then check whether it feels intuitive."
            f"{bridge}"
        ),
            step_number=step_number,
            total_steps=total_steps,
        )

    def _style_output(
        self,
        teaching_mode: str,
        topic: str,
        current_step: Dict,
        base_text: str,
        question_focus: str = "",
        step_number: int = 1,
        total_steps: int = 1,
    ) -> str:
        step_frame = (
            f"Step {step_number} of {total_steps}: {current_step['title']}. "
            f"The goal of this step is to {current_step['goal'].rstrip('.').lower()}. "
        )

        if teaching_mode == "visual":
            picture = (
                f" Picture {topic} like a scene with moving parts. "
                f"In this scene, {current_step['title'].lower()} is the part you should keep your eyes on first. "
                "Here is the visual flow: [big picture] -> [this step] -> [example] -> [check]. "
                "Imagine the idea as a map with one highlighted checkpoint instead of a long paragraph."
            )
            return f"{step_frame}{base_text}{picture}"

        if teaching_mode == "technical":
            precision = (
                f" In technical terms, the key objective in this step is to {current_step['goal'].lower()}. "
                "I will keep the explanation precise and connect it to how the idea behaves in practice."
            )
            return f"{step_frame}{base_text}{precision}"

        if teaching_mode == "exam":
            exam_boost = (
                " For exam focus, remember the definition, the most common application, and one trap to avoid. "
                "I will keep highlighting the parts most likely to be tested."
            )
            return f"{step_frame}{base_text}{exam_boost}"

        if teaching_mode == "socratic":
            target = question_focus or current_step["title"].lower()
            socratic_tail = (
                f" Before I go further, think about this: what would you say is the main purpose of {target}? "
                "Try answering it in one line, and then we can refine it together."
            )
            return f"{step_frame}{base_text}{socratic_tail}"

        return f"{step_frame}{base_text}"

    def _definition_fallback(self, focus: str, subject_knowledge: Dict | None = None) -> str:
        normalized = (focus or "").strip().lower()

        if subject_knowledge and self._matches_subject_focus(subject_knowledge, normalized):
            ladder = subject_knowledge.get("detail_ladder", {})
            overview = subject_knowledge.get("overview", "")
            example = (subject_knowledge.get("beginner_examples") or [""])[0]
            pieces = [overview, ladder.get("basic", "")]
            if example:
                pieces.append(f"For example, think about {example}.")
            return " ".join(piece for piece in pieces if piece).strip()

        if "data science" in normalized:
            return (
                "data science is the field of collecting, cleaning, analyzing, and modeling data to find useful patterns and make better decisions. "
                "It combines statistics, programming, and domain knowledge. "
                "For example, a company can use data science to predict which customers may stop using its product."
            )
        if "python" in normalized:
            return (
                "Python is a programming language designed to be readable and easy to learn. "
                "People use it for automation, websites, data science, and artificial intelligence. "
                "For example, you can write a short Python program to process files or build a machine learning model."
            )
        if "machine learning" in normalized:
            return (
                "machine learning is a way of teaching computers to learn patterns from data instead of programming every rule by hand. "
                "A model studies examples and then makes predictions on new examples. "
                "For example, an email spam filter learns from past spam and non-spam messages."
            )
        if "recursion" in normalized:
            return (
                "recursion is a method where a function solves a problem by calling itself on a smaller version of the same problem. "
                "It always needs a base case so it knows when to stop. "
                "For example, factorial can be defined using factorial of a smaller number."
            )

        clean_focus = focus.strip().rstrip(" ?.")
        return (
            f"{clean_focus} is an important concept that should be understood by its purpose, how it works, and one simple example. "
            f"In simple terms, think of {clean_focus} as an idea or tool used to solve a specific kind of problem. "
            "A good next step would be to see one concrete example so the definition becomes clear."
        )

    def _knowledge_bridge(self, knowledge: Dict, level: str) -> str:
        if not knowledge:
            return ""
        detail = (knowledge.get("detail_ladder") or {}).get(level, "")
        if not detail:
            return ""
        return detail

    def _matches_subject_focus(self, knowledge: Dict, focus: str) -> bool:
        canonical = (knowledge.get("canonical_topic") or "").strip().lower()
        overview = (knowledge.get("overview") or "").strip().lower()
        return bool(focus and ((canonical and focus in canonical) or (canonical and canonical in focus) or (overview and focus in overview)))
