from __future__ import annotations

import difflib
import json
import re
from typing import Dict, List

import google.generativeai as genai

from services.gemini_service import _gemini_is_configured


COMMON_REPLACEMENTS = {
    "wht": "what",
    "wat": "what",
    "waht": "what",
    "whic": "which",
    "y": "why",
    "hw": "how",
    "explan": "explain",
    "plz": "please",
    "pls": "please",
    "recusrion": "recursion",
    "recursion": "recursion",
    "pythin": "python",
    "pyton": "python",
    "algoritm": "algorithm",
    "algorthm": "algorithm",
    "grammer": "grammar",
    "speling": "spelling",
    "undetand": "understand",
    "understad": "understand",
    "understnd": "understand",
    "problm": "problem",
    "sentnce": "sentence",
    "repat": "repeat",
    "agian": "again",
    "frist": "first",
    "secnd": "second",
    "techer": "teacher",
    "tutorr": "tutor",
    "differnt": "different",
    "quesion": "question",
    "questuon": "question",
    "tecknical": "technical",
    "annalysis": "analysis",
}

VOCABULARY = {
    "what",
    "why",
    "how",
    "when",
    "where",
    "which",
    "explain",
    "example",
    "difference",
    "between",
    "python",
    "recursion",
    "algorithm",
    "algorithms",
    "data",
    "science",
    "machine",
    "learning",
    "database",
    "databases",
    "sql",
    "javascript",
    "react",
    "function",
    "functions",
    "class",
    "object",
    "array",
    "list",
    "stack",
    "queue",
    "tree",
    "graph",
    "linked",
    "technical",
    "visual",
    "beginner",
    "exam",
    "topic",
    "question",
    "meaning",
    "define",
    "use",
    "real",
    "life",
    "compare",
    "code",
    "syntax",
    "loop",
    "loops",
    "variable",
    "variables",
    "pointer",
    "pointers",
}


def _normalize_spacing(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip())


def _heuristic_cleanup(text: str) -> str:
    cleaned = _normalize_spacing(text.lower())
    tokens = re.findall(r"[a-zA-Z0-9+#]+|[?.!,]", cleaned)
    fixed: List[str] = []

    for token in tokens:
        if re.fullmatch(r"[?.!,]", token):
            fixed.append(token)
            continue

        replacement = COMMON_REPLACEMENTS.get(token)
        if replacement:
            fixed.append(replacement)
            continue

        if len(token) >= 4:
            match = difflib.get_close_matches(token, VOCABULARY, n=1, cutoff=0.84)
            if match:
                fixed.append(match[0])
                continue

        fixed.append(token)

    joined = " ".join(fixed)
    joined = re.sub(r"\s+([?.!,])", r"\1", joined)
    joined = re.sub(r"\b(can you explain)\b", "can you explain", joined)
    joined = re.sub(r"\b(i not understand)\b", "i do not understand", joined)
    joined = re.sub(r"\b(not proper grammar)\b", "with proper grammar", joined)
    if joined and joined[-1] not in ".?!":
        if joined.split()[0] in {"what", "why", "how", "when", "where", "which", "explain", "define"}:
            joined += "?"
    return joined


def _llm_recover(raw_text: str, topic: str) -> Dict[str, str] | None:
    if not _gemini_is_configured():
        return None

    prompt = f"""You repair student questions for an AI tutor.

The student may have spelling mistakes, grammar mistakes, missing words, or messy phrasing.
Your job is to infer the most likely intended question without changing the meaning.

Current lesson topic: {topic or "general learning"}
Raw student text: {raw_text}

Return ONLY valid JSON:
{{
  "interpreted_text": "best corrected version of the student's intended question",
  "focus": "short phrase naming the main concept being asked about",
  "confidence": 0.0
}}

Rules:
- Keep the same intent as the student.
- Do not invent a different question.
- If the input is already clear, keep it nearly unchanged.
- If the student's grammar is broken, rewrite it into clean natural English while preserving meaning.
- If the student asks for clarification, produce a direct and teachable question, not a fragment.
- confidence must be between 0 and 1.
"""
    try:
        response = genai.GenerativeModel("gemini-1.5-flash").generate_content(prompt)
        text = (response.text or "").strip()
        if "```json" in text:
            text = text.split("```json", 1)[1].split("```", 1)[0].strip()
        elif "```" in text:
            text = text.split("```", 1)[1].split("```", 1)[0].strip()
        parsed = json.loads(text)
        interpreted = _normalize_spacing(parsed.get("interpreted_text", ""))
        if not interpreted:
            return None
        return {
            "interpreted_text": interpreted,
            "focus": _normalize_spacing(parsed.get("focus", "")),
            "confidence": str(parsed.get("confidence", 0.0)),
        }
    except Exception:
        return None


def recover_student_message(raw_text: str, topic: str = "") -> Dict[str, object]:
    raw = _normalize_spacing(raw_text)
    heuristic = _heuristic_cleanup(raw)
    llm = _llm_recover(raw, topic)

    interpreted = llm["interpreted_text"] if llm and llm.get("interpreted_text") else heuristic
    focus = llm["focus"] if llm and llm.get("focus") else ""
    confidence = float(llm["confidence"]) if llm and llm.get("confidence") else (0.72 if interpreted != raw else 0.95)

    return {
        "raw_text": raw,
        "interpreted_text": interpreted,
        "focus": focus,
        "confidence": round(max(0.0, min(confidence, 1.0)), 2),
        "changed": interpreted.lower() != raw.lower(),
    }
