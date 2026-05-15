from flask import Blueprint, request, jsonify, current_app
from services.gemini_service import generate_quiz
from bson import ObjectId
from datetime import datetime

quiz_bp = Blueprint("quiz", __name__)


def _find_by_id(collection, doc_id):
    try:
        doc = collection.find_one({"_id": ObjectId(doc_id)})
        if doc:
            return doc
    except Exception:
        pass
    return collection.find_one({"_id": doc_id})


def _id_query(doc_id):
    try:
        return {"_id": ObjectId(doc_id)}
    except Exception:
        return {"_id": doc_id}


@quiz_bp.route("/generate", methods=["POST"])
def create_quiz():
    data = request.json
    db = current_app.db

    student_id = data.get("student_id")
    session_id = data.get("session_id")
    topic = data.get("topic")
    concepts = data.get("concepts", [])
    num_questions = data.get("num_questions", 5)

    student = _find_by_id(db.students, student_id)
    if not student:
        return jsonify({"error": "Student not found"}), 404

    # Determine adaptive difficulty
    avg_score = student.get("progress", {}).get("avg_quiz_score", 0)
    if avg_score >= 80:
        difficulty = "hard"
    elif avg_score >= 60:
        difficulty = "medium"
    else:
        difficulty = "easy"

    difficulty_override = data.get("difficulty")
    if difficulty_override:
        difficulty = difficulty_override

    quiz_data = generate_quiz(topic, difficulty, num_questions, concepts)

    quiz_doc = {
        "session_id": session_id,
        "student_id": student_id,
        "topic": topic,
        "difficulty": difficulty,
        "questions": quiz_data["questions"],
        "created_at": datetime.utcnow()
    }
    result = db.quizzes.insert_one(quiz_doc)

    return jsonify({
        "quiz_id": str(result.inserted_id),
        "topic": topic,
        "difficulty": difficulty,
        "questions": quiz_data["questions"]
    })


@quiz_bp.route("/submit", methods=["POST"])
def submit_quiz():
    data = request.json
    db = current_app.db

    quiz_id = data.get("quiz_id")
    student_id = data.get("student_id")
    answers = data.get("answers", [])  # [{question_index, selected}]
    time_taken = data.get("time_taken_seconds", 0)

    quiz = _find_by_id(db.quizzes, quiz_id)
    if not quiz:
        return jsonify({"error": "Quiz not found"}), 404

    questions = quiz["questions"]
    evaluated = []
    correct_count = 0

    for ans in answers:
        q_idx = ans["question_index"]
        selected = ans["selected"]
        correct = questions[q_idx]["correct_answer"]
        is_correct = selected == correct
        if is_correct:
            correct_count += 1
        evaluated.append({
            "question_index": q_idx,
            "selected": selected,
            "correct": is_correct,
            "correct_answer": correct,
            "explanation": questions[q_idx]["explanation"]
        })

    score = round((correct_count / len(questions)) * 100, 1) if questions else 0

    # Generate feedback message
    if score >= 90:
        feedback = "Outstanding! You've mastered this topic. Ready for the next challenge!"
    elif score >= 70:
        feedback = "Great job! You have a solid understanding. Review the missed questions to perfect it."
    elif score >= 50:
        feedback = "Good effort! You're getting there. Let's revisit the trickier concepts together."
    else:
        feedback = "Keep going! Every expert was once a beginner. Let's go over these concepts again."

    # Save result
    result_doc = {
        "quiz_id": quiz_id,
        "student_id": student_id,
        "topic": quiz["topic"],
        "answers": evaluated,
        "score": score,
        "time_taken_seconds": time_taken,
        "submitted_at": datetime.utcnow(),
        "feedback": feedback
    }
    db.quiz_results.insert_one(result_doc)

    # Update student avg score
    all_results = list(db.quiz_results.find({"student_id": student_id}))
    scores = [r["score"] for r in all_results]
    new_avg = round(sum(scores) / len(scores), 1) if scores else 0

    db.students.update_one(
        _id_query(student_id),
        {
            "$push": {"progress.quiz_scores": {"topic": quiz["topic"], "score": score, "date": datetime.utcnow()}},
            "$set": {"progress.avg_quiz_score": new_avg}
        }
    )

    return jsonify({
        "score": score,
        "correct": correct_count,
        "total": len(questions),
        "feedback": feedback,
        "evaluated": evaluated
    })


@quiz_bp.route("/history/<student_id>", methods=["GET"])
def quiz_history(student_id):
    db = current_app.db
    results = list(db.quiz_results.find(
        {"student_id": student_id},
        sort=[("submitted_at", -1)],
        limit=20
    ))
    for r in results:
        r["_id"] = str(r["_id"])
        r["submitted_at"] = r["submitted_at"].isoformat()
    return jsonify({"results": results})
