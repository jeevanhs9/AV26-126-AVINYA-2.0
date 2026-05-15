from __future__ import annotations

from datetime import datetime
from typing import Dict, List

from bson import ObjectId

from services.elevenlabs_tts import ElevenLabsTTS
from services.gemini_live import GeminiLiveTeacher, split_for_voice
from services.lesson_manager import LessonManager
from services.question_understanding import recover_student_message


class LiveTeacherSession:
    def __init__(self, db, student: Dict, session_id: str, topic: str, teaching_mode: str):
        self.db = db
        self.student = student
        self.lesson_manager = LessonManager(db)
        self.teacher = GeminiLiveTeacher()
        self.tts = ElevenLabsTTS()
        self.state = self.lesson_manager.create_live_state(student, session_id, topic, teaching_mode)
        self.history: List[Dict[str, str]] = []
        self.active_stream_id = 0
        self.closed = False

    def bootstrap_events(self) -> List[Dict]:
        intro = self.lesson_manager.build_bootstrap_text(self.state)
        self.history.append({"role": "model", "content": intro})
        self._persist_message("model", intro, "teaching", self.state.last_student_intent)
        self.state = self.lesson_manager.apply_teacher_turn(self.state, intro)
        self._sync_session_record()
        return self._build_teacher_events(intro, provider="session-bootstrap", auto_continue=True)

    def handle_event(self, payload: Dict) -> List[Dict]:
        event_type = payload.get("type")

        if event_type == "student.interrupt":
            self.active_stream_id += 1
            return [
                {
                    "type": "teacher.interrupted",
                    "streamId": self.active_stream_id,
                    "timestamp": datetime.utcnow().isoformat(),
                }
            ]

        if event_type == "student.transcript_final":
            transcript = (payload.get("transcript") or "").strip()
            if not transcript:
                return []
            recovery = recover_student_message(transcript, self.state.topic)
            interpreted_transcript = recovery["interpreted_text"]
            is_interruption = bool(payload.get("interrupt"))
            self.state = self.lesson_manager.apply_student_turn(self.state, interpreted_transcript, is_interruption)
            self.history.append({"role": "user", "content": interpreted_transcript})
            self._persist_message(
                "user",
                transcript,
                "doubt" if self.state.last_student_intent in {"question", "clarify", "example_request"} else "conversation",
                self.state.last_student_intent,
                normalized_content=interpreted_transcript,
                recovery_confidence=recovery["confidence"],
            )

            teacher_turn = self.teacher.generate_teacher_turn(
                self.student,
                self.state.to_dict(),
                list(self.history),
                interpreted_transcript,
                resume_requested=is_interruption,
                original_student_text=transcript,
            )
            self.history.append({"role": "model", "content": teacher_turn["text"]})
            self._persist_message("model", teacher_turn["text"], "teaching", self.state.last_student_intent)
            self.state = self.lesson_manager.apply_teacher_turn(self.state, teacher_turn["text"])
            self._sync_session_record()
            return self._build_teacher_events(
                teacher_turn["text"],
                provider=teacher_turn["provider"],
                voice_model=teacher_turn["voice_model"],
                auto_continue=not self.state.lesson_complete,
            )

        if event_type == "lesson.set_mode":
            next_mode = (payload.get("teachingMode") or "").strip() or self.state.teaching_mode
            self.state.teaching_mode = next_mode
            self.db.sessions.update_one(
                self._session_query(),
                {"$set": {"teaching_mode": next_mode}},
            )
            self.db.students.update_one(
                self._student_query(),
                {"$set": {"preferences.teaching_mode": next_mode}},
            )

            mode_ack = (
                f"Switched to {next_mode} mode. "
                f"I will now teach {self.state.topic} in a way that better matches this style."
            )
            self.history.append({"role": "model", "content": mode_ack})
            self._persist_message("model", mode_ack, "teaching", "mode_change")
            self.state = self.lesson_manager.apply_teacher_turn(self.state, mode_ack)
            self._sync_session_record()
            return self._build_teacher_events(
                mode_ack,
                provider="mode-switch",
                auto_continue=False,
            )

        if event_type == "lesson.continue":
            if self.state.lesson_complete:
                wrap_up = (
                    f"We have reached the end of our guided lesson on {self.state.topic}. "
                    "If you want, we can recap, practice with a quiz, or go deeper into one subtopic."
                )
                self.history.append({"role": "model", "content": wrap_up})
                self._persist_message("model", wrap_up, "summary", "continue")
                self._sync_session_record()
                return self._build_teacher_events(wrap_up, provider="lesson-complete", auto_continue=False)

            self.state = self.lesson_manager.advance_step(self.state)
            prompt = payload.get("prompt") or f"Continue the lesson with the step '{self.state.current_step()['title']}'."
            teacher_turn = self.teacher.generate_teacher_turn(
                self.student,
                self.state.to_dict(),
                list(self.history),
                prompt,
                resume_requested=False,
                forced_mode="continue",
            )
            self.history.append({"role": "model", "content": teacher_turn["text"]})
            self._persist_message("model", teacher_turn["text"], "teaching", "continue")
            self.state = self.lesson_manager.apply_teacher_turn(self.state, teacher_turn["text"])
            self._sync_session_record()
            return self._build_teacher_events(
                teacher_turn["text"],
                provider=teacher_turn["provider"],
                voice_model=teacher_turn["voice_model"],
                auto_continue=not self.state.lesson_complete,
            )

        return []

    def close(self) -> None:
        if self.closed:
            return
        self.closed = True
        self.db.sessions.update_one(
            self._session_query(),
            {"$set": {
                "ended_at": datetime.utcnow(),
                "summary": self.state.rolling_summary[:500],
                "concepts_taught": [step["title"] for step in self.state.lesson_plan[: self.state.current_step_index + 1]],
                "doubts_asked": list(self.state.previous_doubts),
                "lesson_progress_note": self.state.current_subtopic,
                "session_memory_summary": self.state.rolling_summary,
                "turn_count": self.state.turn_count,
            }},
        )
        self.db.students.update_one(
            self._student_query(),
            {"$set": {"progress.last_active": datetime.utcnow(), "progress.streak_days": self._calculate_streak_days()}},
        )

    def _build_teacher_events(
        self,
        teacher_text: str,
        provider: str,
        voice_model: str = "browser-speech-synthesis",
        auto_continue: bool = False,
    ) -> List[Dict]:
        self.active_stream_id += 1
        stream_id = self.active_stream_id
        chunks = split_for_voice(teacher_text)
        events: List[Dict] = [
            {
                "type": "teacher.state",
                "streamId": stream_id,
                "provider": provider,
                "voiceModel": voice_model,
                "lessonState": self.state.to_dict(),
                "timestamp": datetime.utcnow().isoformat(),
            }
        ]
        for index, chunk in enumerate(chunks):
            audio_payload = self.tts.synthesize(chunk)
            events.append(
                {
                    "type": "teacher.chunk",
                    "streamId": stream_id,
                    "index": index,
                    "text": chunk,
                    "final": index == len(chunks) - 1,
                    "audioBase64": audio_payload["audioBase64"] if audio_payload else None,
                    "mimeType": audio_payload["mimeType"] if audio_payload else None,
                    "audioVoiceModel": audio_payload["voiceModel"] if audio_payload else voice_model,
                }
            )
        events.append(
            {
                "type": "teacher.message",
                "streamId": stream_id,
                "text": teacher_text,
                "autoContinueSuggested": auto_continue,
            }
        )
        return events

    def _persist_message(
        self,
        role: str,
        content: str,
        message_type: str,
        student_intent: str | None,
        normalized_content: str | None = None,
        recovery_confidence: float | None = None,
    ) -> None:
        doc = {
            "session_id": self.state.session_id,
            "student_id": self.state.student_id,
            "role": role,
            "content": content,
            "timestamp": datetime.utcnow(),
            "message_type": message_type,
            "topic": self.state.topic,
            "student_intent": student_intent,
        }
        if normalized_content:
            doc["normalized_content"] = normalized_content
        if recovery_confidence is not None:
            doc["input_recovery_confidence"] = recovery_confidence
        self.db.messages.insert_one(doc)
        self.db.students.update_one(
            self._student_query(),
            {"$inc": {"progress.total_messages": 1}, "$set": {"progress.last_active": datetime.utcnow()}},
        )

    def _sync_session_record(self) -> None:
        self.db.sessions.update_one(
            self._session_query(),
            {"$set": {
                "topic": self.state.topic,
                "teaching_mode": self.state.teaching_mode,
                "summary": self.state.rolling_summary[:500],
                "doubts_asked": list(self.state.previous_doubts),
                "concepts_taught": [step["title"] for step in self.state.lesson_plan[: self.state.current_step_index + 1]],
                "last_student_intent": self.state.last_student_intent,
                "lesson_progress_note": self.state.current_subtopic,
                "session_memory_summary": self.state.rolling_summary,
                "turn_count": self.state.turn_count,
            }},
        )
        self.db.students.update_one(
            self._student_query(),
            {"$addToSet": {"progress.topics_covered": self.state.topic}},
        )

    def _calculate_streak_days(self) -> int:
        last_active = (self.student.get("progress") or {}).get("last_active")
        if not isinstance(last_active, datetime):
            return max(1, (self.student.get("progress") or {}).get("streak_days", 0) or 0)
        delta_days = (datetime.utcnow().date() - last_active.date()).days
        previous = int((self.student.get("progress") or {}).get("streak_days", 0) or 0)
        if delta_days <= 0:
            return max(1, previous)
        if delta_days == 1:
            return max(1, previous + 1)
        return 1

    def _student_query(self) -> Dict:
        try:
            return {"_id": ObjectId(self.state.student_id)}
        except Exception:
            return {"_id": self.state.student_id}

    def _session_query(self) -> Dict:
        try:
            return {"_id": ObjectId(self.state.session_id)}
        except Exception:
            return {"_id": self.state.session_id}
