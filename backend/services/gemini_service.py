import google.generativeai as genai
import os
import json
from typing import Any, Dict, List, Optional

from services.adaptive_prompts import build_adaptive_system_prompt
from services.teaching_state import StudentIntent

genai.configure(api_key=os.getenv("GEMINI_API_KEY", "your-gemini-api-key"))

model = genai.GenerativeModel("gemini-1.5-flash")


def _gemini_is_configured() -> bool:
    key = os.getenv("GEMINI_API_KEY", "")
    return bool(key and "your_gemini_api_key" not in key and "your-gemini-api-key" not in key)

def _format_history_for_prompt(conversation_history: List[Dict[str, str]], limit: int = 10) -> str:
    tail = conversation_history[-limit:] if conversation_history else []
    lines = []
    for m in tail:
        role = m.get("role", "user")
        label = "STUDENT" if role == "user" else "ARIA"
        lines.append(f"{label}: {m.get('content', '')}")
    return "\n".join(lines)


def chat_with_teacher(
    student: Dict[str, Any],
    session: Dict[str, Any],
    conversation_history: List[Dict[str, str]],
    user_message: str,
    turn_context: Optional[Dict[str, Any]] = None,
) -> str:
    """
    turn_context (optional) may include:
      - memory: dict from conversation_memory.build_turn_memory
      - intent: StudentIntent
      - prompt_phase: str
      - resume_context: str
      - teaching_mode_override: str
    When omitted, sensible defaults are applied for backward compatibility.
    """
    turn_context = turn_context or {}
    intent = turn_context.get("intent") or StudentIntent.GENERAL
    if not isinstance(intent, StudentIntent):
        intent = StudentIntent.GENERAL

    memory = turn_context.get("memory") or {}
    prompt_phase = turn_context.get("prompt_phase") or "core"
    resume_context = turn_context.get("resume_context") or (session.get("topic") or "this lesson")
    mode_override = turn_context.get("teaching_mode_override")
    original_user_message = turn_context.get("original_user_message") or user_message
    interpreted_user_message = turn_context.get("interpreted_user_message") or user_message

    system_prompt = build_adaptive_system_prompt(
        student=student,
        session=session,
        memory=memory,
        student_intent=intent,
        prompt_phase=prompt_phase,
        resume_context=resume_context,
        teaching_mode_override=mode_override,
    )

    history_block = _format_history_for_prompt(conversation_history, limit=12)
    payload = f"""{system_prompt}

Conversation (most recent excerpt):
{history_block if history_block else "(Start of conversation.)"}

Original student wording:
{original_user_message}

Interpreted intended student message:
{interpreted_user_message}

STUDENT: {interpreted_user_message}

ARIA (reply as the tutor):"""

    response = model.generate_content(payload)
    return response.text


def generate_quiz(topic, difficulty, num_questions=5, concepts=[]):
    """Generate adaptive quiz questions"""
    if not _gemini_is_configured():
        return _fallback_quiz(topic, difficulty, num_questions, concepts)

    concepts_str = f"Focus specifically on: {', '.join(concepts)}" if concepts else ""

    prompt = f"""Generate a {difficulty} difficulty quiz about "{topic}".
{concepts_str}
Number of questions: {num_questions}

Return ONLY valid JSON in this exact format:
{{
  "questions": [
    {{
      "question": "Clear question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": 0,
      "explanation": "Why this answer is correct, in 1-2 sentences."
    }}
  ]
}}

Requirements:
- Questions should test understanding, not just memorization
- Options should be plausible (no obviously wrong answers)
- correct_answer is the 0-based index of the correct option
- Vary question types: conceptual, application, scenario-based
- Match difficulty: easy=recall, medium=application, hard=analysis/synthesis"""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()

        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()

        return json.loads(text)
    except Exception:
        return _fallback_quiz(topic, difficulty, num_questions, concepts)


def generate_session_summary(conversation_history, topic):
    """Generate a summary of what was taught"""
    messages_text = "\n".join([
        f"{m['role'].upper()}: {m['content']}"
        for m in conversation_history
    ])

    prompt = f"""Based on this teaching session about "{topic}", extract:
1. Key concepts taught (list of 3-7 concepts)
2. Doubts the student asked
3. A 2-sentence session summary

Conversation:
{messages_text}

Return ONLY JSON:
{{
  "concepts_taught": ["concept1", "concept2"],
  "doubts_asked": ["doubt1", "doubt2"],
  "summary": "Two sentence summary here."
}}"""

    response = model.generate_content(prompt)
    text = response.text.strip()
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0].strip()
    elif "```" in text:
        text = text.split("```")[1].split("```")[0].strip()

    return json.loads(text)


def generate_recommendations(student):
    """Generate personalized topic recommendations"""
    topics_covered = student.get("progress", {}).get("topics_covered", [])
    quiz_scores = student.get("progress", {}).get("quiz_scores", [])
    avg_score = student.get("progress", {}).get("avg_quiz_score", 0)

    weak_topics = [q["topic"] for q in quiz_scores if q.get("score", 100) < 60]

    prompt = f"""A student has covered these topics: {', '.join(topics_covered) or 'none yet'}
Weak areas (low quiz scores): {', '.join(weak_topics) or 'none identified'}
Average score: {avg_score}%

Suggest 5 next topics to study. Mix revision of weak areas and new topics that naturally follow.
Return ONLY JSON:
{{"recommendations": ["topic1", "topic2", "topic3", "topic4", "topic5"]}}"""

    response = model.generate_content(prompt)
    text = response.text.strip()
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0].strip()
    elif "```" in text:
        text = text.split("```")[1].split("```")[0].strip()

    return json.loads(text).get("recommendations", [])


def _fallback_quiz(topic, difficulty, num_questions=5, concepts=None):
    concepts = concepts or []
    focus = concepts[0] if concepts else topic

    templates = {
        "easy": [
            {
                "question": f"What best describes {focus}?",
                "options": [
                    f"A core idea related to {topic}",
                    "A hardware device",
                    "A type of operating system only",
                    "A network cable standard",
                ],
                "correct_answer": 0,
                "explanation": f"{focus} is best understood as a core concept within {topic}, not a hardware or networking standard.",
            },
            {
                "question": f"Why do learners study {topic}?",
                "options": [
                    "To understand concepts and apply them to real problems",
                    "Only to memorize random definitions",
                    "Only to avoid using examples",
                    "Only to replace all other subjects",
                ],
                "correct_answer": 0,
                "explanation": f"{topic} is studied so the learner can understand it clearly and apply it in practice.",
            },
        ],
        "medium": [
            {
                "question": f"Which situation best shows {focus} being applied?",
                "options": [
                    f"Using {topic} to solve a meaningful problem step by step",
                    "Ignoring the concept and guessing randomly",
                    "Memorizing terms without understanding",
                    "Avoiding all examples",
                ],
                "correct_answer": 0,
                "explanation": f"A correct application of {focus} involves using the concept deliberately to solve a real problem.",
            },
            {
                "question": f"What is the best learning strategy for understanding {topic}?",
                "options": [
                    "Learn the idea, see an example, and practice with feedback",
                    "Read only the title once",
                    "Skip all exercises",
                    "Avoid asking questions",
                ],
                "correct_answer": 0,
                "explanation": "Concept learning is strongest when explanation, examples, and practice are combined.",
            },
        ],
        "hard": [
            {
                "question": f"Which response shows deeper understanding of {focus}?",
                "options": [
                    f"Explaining the concept, applying it, and comparing it with a similar idea in {topic}",
                    "Repeating one memorized line only",
                    "Ignoring examples completely",
                    "Saying the concept has no use",
                ],
                "correct_answer": 0,
                "explanation": "Deep understanding includes explanation, application, and comparison, not memorization alone.",
            },
            {
                "question": f"If a student is confused about {topic}, what should happen next?",
                "options": [
                    "Simplify the idea, give an example, and re-check understanding",
                    "End the lesson immediately",
                    "Remove all explanations",
                    "Mark every answer wrong",
                ],
                "correct_answer": 0,
                "explanation": "Good teaching adapts by simplifying, illustrating, and checking understanding again.",
            },
        ],
    }

    base_questions = templates.get(difficulty, templates["easy"])
    questions = []
    while len(questions) < max(1, num_questions):
        template = base_questions[len(questions) % len(base_questions)]
        questions.append(template)

    return {"questions": questions[:num_questions]}
