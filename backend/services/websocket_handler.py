from __future__ import annotations

import json
from datetime import datetime

from bson import ObjectId
from flask import current_app, request

from services.live_session import LiveTeacherSession


def _student_lookup(db, student_id: str):
    try:
        return db.students.find_one({"_id": ObjectId(student_id)})
    except Exception:
        return db.students.find_one({"_id": student_id})


def _student_query(student_id: str):
    try:
        return {"_id": ObjectId(student_id)}
    except Exception:
        return {"_id": student_id}


def _ensure_session(db, student_id: str, topic: str, teaching_mode: str) -> str:
    session_doc = {
        "student_id": student_id,
        "topic": topic,
        "teaching_mode": teaching_mode,
        "started_at": datetime.utcnow(),
        "ended_at": None,
        "messages": [],
        "concepts_taught": [],
        "doubts_asked": [],
        "summary": "",
    }
    result = db.sessions.insert_one(session_doc)
    db.students.update_one(
        _student_query(student_id),
        {
            "$inc": {"progress.total_sessions": 1},
            "$addToSet": {"progress.topics_covered": topic},
            "$set": {
                "preferences.teaching_mode": teaching_mode,
                "progress.last_active": datetime.utcnow(),
            },
        },
    )
    return str(result.inserted_id)


def register_live_socket(sock):
    @sock.route("/ws/live-teacher")
    def live_teacher(ws):
        db = current_app.db
        student_id = request.args.get("student_id", "").strip()
        topic = request.args.get("topic", "General Knowledge").strip() or "General Knowledge"
        teaching_mode = request.args.get("teaching_mode", "beginner").strip() or "beginner"
        session_id = request.args.get("session_id", "").strip()

        student = _student_lookup(db, student_id)
        if not student:
            ws.send(json.dumps({"type": "error", "message": "Student not found"}))
            return

        if not session_id:
            session_id = _ensure_session(db, str(student["_id"]), topic, teaching_mode)

        live_session = LiveTeacherSession(
            db=db,
            student=student,
            session_id=session_id,
            topic=topic,
            teaching_mode=teaching_mode,
        )

        ws.send(
            json.dumps(
                {
                    "type": "session.ready",
                    "sessionId": session_id,
                    "topic": topic,
                    "teachingMode": teaching_mode,
                    "studentName": student.get("name") or "Student",
                }
            )
        )
        for event in live_session.bootstrap_events():
            ws.send(json.dumps(event))

        try:
            while True:
                raw = ws.receive()
                if raw is None:
                    break
                try:
                    payload = json.loads(raw)
                except json.JSONDecodeError:
                    ws.send(json.dumps({"type": "error", "message": "Invalid JSON payload"}))
                    continue

                for event in live_session.handle_event(payload):
                    ws.send(json.dumps(event))
        finally:
            live_session.close()
