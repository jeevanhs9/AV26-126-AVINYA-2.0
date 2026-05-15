from flask import Blueprint, request, jsonify, current_app
from bson import ObjectId
from datetime import datetime

from services.gemini_service import chat_with_teacher, generate_session_summary
from services.lesson_session_manager import (
    LessonSessionManager,
    default_session_fields,
    ensure_session_extensions,
)
from services.question_understanding import recover_student_message

chat_bp = Blueprint("chat", __name__)


def serialize(doc):
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc


@chat_bp.route("/session/start", methods=["POST"])
def start_session():
    data = request.json
    db = current_app.db

    student_id = data.get("student_id")
    topic = data.get("topic", "General Knowledge")
    teaching_mode = data.get("teaching_mode", "beginner")

    student = db.students.find_one({"_id": ObjectId(student_id)})
    if not student:
        return jsonify({"error": "Student not found"}), 404

    db.students.update_one(
        {"_id": ObjectId(student_id)},
        {"$set": {"preferences.teaching_mode": teaching_mode}},
    )

    session = {
        "student_id": student_id,
        "topic": topic,
        "teaching_mode": teaching_mode,
        "started_at": datetime.utcnow(),
        "ended_at": None,
        "messages": [],
        "concepts_taught": [],
        "doubts_asked": [],
        "summary": "",
        **default_session_fields(),
    }
    result = db.sessions.insert_one(session)
    session_id = str(result.inserted_id)
    session["_id"] = result.inserted_id

    student["preferences"]["teaching_mode"] = teaching_mode

    lsm = LessonSessionManager(db)
    opener = f"Hello! I want to learn about: {topic}. Please start teaching me."
    turn = lsm.prepare_turn(session, student, opener, history_docs=[])

    opening = chat_with_teacher(
        student,
        session,
        [],
        opener,
        turn_context={
            "memory": turn["memory"],
            "intent": turn["intent"],
            "prompt_phase": turn["prompt_phase"],
            "resume_context": turn["resume_context"],
            "teaching_mode_override": teaching_mode,
        },
    )

    lsm.persist_after_model_reply(session, opener, opening, turn["intent"], turn["stored_phase"])

    msg = {
        "session_id": session_id,
        "student_id": student_id,
        "role": "model",
        "content": opening,
        "timestamp": datetime.utcnow(),
        "message_type": "teaching",
        "topic": topic,
        "student_intent": turn["intent"].value,
    }
    db.messages.insert_one(msg)

    db.students.update_one(
        {"_id": ObjectId(student_id)},
        {
            "$inc": {"progress.total_sessions": 1},
            "$set": {"progress.last_active": datetime.utcnow()},
        },
    )

    return jsonify({
        "session_id": session_id,
        "opening_message": opening,
        "topic": topic,
    })


@chat_bp.route("/message", methods=["POST"])
def send_message():
    data = request.json
    db = current_app.db

    student_id = data.get("student_id")
    session_id = data.get("session_id")
    user_message = data.get("message", "").strip()
    mode_override = data.get("teaching_mode")

    if not user_message:
        return jsonify({"error": "Message cannot be empty"}), 400

    student = db.students.find_one({"_id": ObjectId(student_id)})
    session = db.sessions.find_one({"_id": ObjectId(session_id)})

    if not student or not session:
        return jsonify({"error": "Student or session not found"}), 404

    ensure_session_extensions(session)

    if mode_override:
        db.sessions.update_one(
            {"_id": ObjectId(session_id)},
            {"$set": {"teaching_mode": mode_override}},
        )
        session["teaching_mode"] = mode_override

    recovery = recover_student_message(user_message, session.get("topic", ""))
    interpreted_message = recovery["interpreted_text"]

    history_docs = list(db.messages.find(
        {"session_id": session_id},
        sort=[("timestamp", 1)],
    ))
    conversation_history = [
        {"role": "user" if d["role"] == "user" else "model", "content": d["content"]}
        for d in history_docs
    ]

    lsm = LessonSessionManager(db)
    turn = lsm.prepare_turn(session, student, interpreted_message, history_docs)

    db.messages.insert_one({
        "session_id": session_id,
        "student_id": student_id,
        "role": "user",
        "content": user_message,
        "normalized_content": interpreted_message,
        "input_recovery_confidence": recovery["confidence"],
        "timestamp": datetime.utcnow(),
        "message_type": "doubt" if turn["intent"].value == "doubt" else "conversation",
        "topic": session["topic"],
        "student_intent": turn["intent"].value,
    })

    ai_response = chat_with_teacher(
        student,
        session,
        conversation_history,
        interpreted_message,
        turn_context={
            "memory": turn["memory"],
            "intent": turn["intent"],
            "prompt_phase": turn["prompt_phase"],
            "resume_context": turn["resume_context"],
            "teaching_mode_override": mode_override,
            "original_user_message": user_message,
            "interpreted_user_message": interpreted_message,
        },
    )

    post_meta = lsm.persist_after_model_reply(
        session,
        interpreted_message,
        ai_response,
        turn["intent"],
        turn["stored_phase"],
    )

    db.messages.insert_one({
        "session_id": session_id,
        "student_id": student_id,
        "role": "model",
        "content": ai_response,
        "timestamp": datetime.utcnow(),
        "message_type": "teaching",
        "topic": session["topic"],
    })

    db.students.update_one(
        {"_id": ObjectId(student_id)},
        {
            "$inc": {"progress.total_messages": 2},
            "$set": {"progress.last_active": datetime.utcnow()},
        },
    )

    return jsonify({
        "response": ai_response,
        "session_id": session_id,
        "student_intent": turn["intent"].value,
        "teaching_phase": post_meta["teaching_phase"],
        "interpreted_message": interpreted_message,
        "input_recovery_changed": recovery["changed"],
    })


@chat_bp.route("/session/<session_id>/end", methods=["POST"])
def end_session(session_id):
    data = request.json
    db = current_app.db
    student_id = data.get("student_id")

    session = db.sessions.find_one({"_id": ObjectId(session_id)})
    if not session:
        return jsonify({"error": "Session not found"}), 404

    history_docs = list(db.messages.find({"session_id": session_id}))
    conversation_history = [{"role": d["role"], "content": d["content"]} for d in history_docs]

    try:
        summary_data = generate_session_summary(conversation_history, session["topic"])
        concepts = summary_data.get("concepts_taught", [])
        doubts = summary_data.get("doubts_asked", [])
        summary_text = summary_data.get("summary", "")
    except Exception:
        concepts, doubts, summary_text = [], [], "Session completed."

    db.sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$set": {
            "ended_at": datetime.utcnow(),
            "concepts_taught": concepts,
            "doubts_asked": doubts,
            "summary": summary_text,
            "teaching_phase": "recap",
        }},
    )

    topic = session["topic"]
    db.students.update_one(
        {"_id": ObjectId(student_id)},
        {"$addToSet": {"progress.topics_covered": topic}},
    )

    return jsonify({
        "summary": summary_text,
        "concepts_taught": concepts,
        "doubts_asked": doubts,
    })


@chat_bp.route("/session/<session_id>/history", methods=["GET"])
def get_history(session_id):
    db = current_app.db
    messages = list(db.messages.find(
        {"session_id": session_id},
        sort=[("timestamp", 1)],
    ))
    for m in messages:
        m["_id"] = str(m["_id"])
        m["timestamp"] = m["timestamp"].isoformat()
    return jsonify({"messages": messages})
