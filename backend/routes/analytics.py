from flask import Blueprint, request, jsonify, current_app
from services.gemini_service import generate_recommendations
from bson import ObjectId
from datetime import datetime, timedelta

analytics_bp = Blueprint("analytics", __name__)


def _student_lookup(db, student_id):
    try:
        student = db.students.find_one({"_id": ObjectId(student_id)})
        if student:
            return student
    except Exception:
        pass
    return db.students.find_one({"_id": student_id})


def _safe_avg(values):
    return round(sum(values) / len(values), 1) if values else 0


def _recommended_mode(avg_score, topic_summary):
    weak_count = sum(1 for item in topic_summary if item["avg_score"] < 60)
    strong_count = sum(1 for item in topic_summary if item["avg_score"] >= 80)

    if avg_score < 45 or weak_count >= 3:
        return {
            "mode": "beginner",
            "reason": "The student needs more scaffolding, simpler language, and slower pacing.",
        }
    if avg_score < 60:
        return {
            "mode": "visual",
            "reason": "The student may benefit from mental models, diagrams, and concept pictures.",
        }
    if avg_score < 75:
        return {
            "mode": "socratic",
            "reason": "The student is progressing and can improve through guided reasoning and checks.",
        }
    if strong_count >= max(2, len(topic_summary) // 2) and avg_score >= 80:
        return {
            "mode": "technical",
            "reason": "Performance is strong enough to handle deeper detail and sharper explanations.",
        }
    return {
        "mode": "exam",
        "reason": "The student is fairly stable and can benefit from tighter recall-focused practice.",
    }


def _learning_profile(avg_score, topic_summary, recent_scores):
    weak_topics = [item["topic"] for item in topic_summary if item["avg_score"] < 60][:3]
    strong_topics = [item["topic"] for item in topic_summary if item["avg_score"] >= 80][:3]

    trend = "steady"
    if len(recent_scores) >= 2:
        delta = recent_scores[-1]["score"] - recent_scores[0]["score"]
        if delta >= 10:
            trend = "improving"
        elif delta <= -10:
            trend = "dropping"

    if avg_score < 45:
        support_level = "high_support"
        pacing = "slow"
        summary = "The student needs stronger support, more recap, and concept rebuilding before pace increases."
        actions = [
            "Teach in smaller chunks with more examples.",
            "Pause often for understanding checks.",
            "Revisit weak topics before introducing harder layers.",
        ]
    elif avg_score < 65:
        support_level = "guided_growth"
        pacing = "steady"
        summary = "The student is learning but still needs guided reinforcement in weaker areas."
        actions = [
            "Use examples before abstraction.",
            "Target one weak topic at a time.",
            "Mix explanation with short quizzes and recaps.",
        ]
    elif avg_score < 80:
        support_level = "independent_progress"
        pacing = "steady_to_fast"
        summary = "The student is reasonably stable and can handle moderate challenge with periodic checks."
        actions = [
            "Increase reasoning-based questions.",
            "Bridge topics together more often.",
            "Use stretch prompts after correct understanding.",
        ]
    else:
        support_level = "advanced_momentum"
        pacing = "fast"
        summary = "The student is performing strongly and is ready for deeper, more technical progression."
        actions = [
            "Increase depth and precision.",
            "Introduce edge cases and tradeoffs.",
            "Use mastery checks instead of repeated basics.",
        ]

    return {
        "support_level": support_level,
        "pacing": pacing,
        "trend": trend,
        "summary": summary,
        "weak_topics": weak_topics,
        "strong_topics": strong_topics,
        "teaching_actions": actions,
    }


@analytics_bp.route("/student/<student_id>", methods=["GET"])
def get_analytics(student_id):
    db = current_app.db

    student = _student_lookup(db, student_id)
    if not student:
        return jsonify({"error": "Student not found"}), 404

    # Sessions in last 7 days
    week_ago = datetime.utcnow() - timedelta(days=7)
    recent_sessions = list(db.sessions.find({
        "student_id": student_id,
        "started_at": {"$gte": week_ago}
    }))

    # Quiz performance by topic
    quiz_results = list(db.quiz_results.find({"student_id": student_id}))
    topic_performance = {}
    for r in quiz_results:
        t = r.get("topic", "General")
        if t not in topic_performance:
            topic_performance[t] = {"scores": [], "attempts": 0}
        topic_performance[t]["scores"].append(r["score"])
        topic_performance[t]["attempts"] += 1

    topic_summary = []
    for topic, data in topic_performance.items():
        avg = _safe_avg(data["scores"])
        topic_summary.append({
            "topic": topic,
            "avg_score": avg,
            "attempts": data["attempts"],
            "status": "mastered" if avg >= 80 else "learning" if avg >= 60 else "needs_review"
        })

    if not topic_summary:
        session_topics = {}
        for session in db.sessions.find({"student_id": student_id}):
            topic = session.get("topic", "General")
            concepts = session.get("concepts_taught") or []
            progress_hint = session.get("turn_count", 0) or len(concepts)
            score = min(90, max(35, 35 + progress_hint * 6))
            existing = session_topics.get(topic)
            if not existing or score > existing["avg_score"]:
                session_topics[topic] = {
                    "topic": topic,
                    "avg_score": score,
                    "attempts": max(1, progress_hint),
                    "status": "learning" if score < 80 else "mastered",
                }
        topic_summary = list(session_topics.values())

    # Recent quiz scores for chart
    recent_scores = []
    for r in quiz_results[-10:]:
        recent_scores.append({
            "topic": r.get("topic", "General"),
            "score": r["score"],
            "date": r["submitted_at"].isoformat()
        })

    if not recent_scores:
        fallback_sessions = list(db.sessions.find({"student_id": student_id}, sort=[("started_at", 1)], limit=10))
        for session in fallback_sessions:
            progress_hint = session.get("turn_count", 0) or len(session.get("concepts_taught") or [])
            score = min(90, max(35, 35 + progress_hint * 6))
            started_at = session.get("started_at")
            recent_scores.append({
                "topic": session.get("topic", "General"),
                "score": score,
                "date": started_at.isoformat() if started_at else datetime.utcnow().isoformat(),
            })

    # Generate AI recommendations
    try:
        recommendations = generate_recommendations(student)
    except Exception:
        recommendations = student.get("recommendations", [])

    progress = student.get("progress", {})
    total_sessions = progress.get("total_sessions", 0) or len(list(db.sessions.find({"student_id": student_id})))
    total_messages = progress.get("total_messages", 0) or len(list(db.messages.find({"student_id": student_id})))
    topics_covered = progress.get("topics_covered", []) or sorted({s.get("topic") for s in db.sessions.find({"student_id": student_id}) if s.get("topic")})
    avg_score = progress.get("avg_quiz_score", 0)

    last_active = progress.get("last_active")
    streak_days = progress.get("streak_days", 0) or (1 if last_active else 0)
    recommended_mode = _recommended_mode(avg_score, topic_summary)
    learning_profile = _learning_profile(avg_score, topic_summary, recent_scores)

    try:
        db.students.update_one(
            {"_id": student.get("_id")},
            {"$set": {
                "recommendations": recommendations,
                "progress.total_sessions": total_sessions,
                "progress.total_messages": total_messages,
                "progress.topics_covered": topics_covered,
                "progress.streak_days": streak_days,
            }}
        )
    except Exception:
        pass

    return jsonify({
        "overview": {
            "total_sessions": total_sessions,
            "total_messages": total_messages,
            "avg_quiz_score": avg_score,
            "topics_covered": len(topics_covered),
            "streak_days": streak_days,
        },
        "topics_covered": topics_covered,
        "topic_performance": topic_summary,
        "recent_scores": recent_scores,
        "recommendations": recommendations,
        "learning_profile": learning_profile,
        "teaching_recommendation": recommended_mode,
        "recent_sessions": len(recent_sessions),
        "teaching_mode": student.get("preferences", {}).get("teaching_mode", "beginner")
    })


@analytics_bp.route("/sessions/<student_id>", methods=["GET"])
def get_sessions(student_id):
    db = current_app.db
    sessions = list(db.sessions.find(
        {"student_id": student_id},
        sort=[("started_at", -1)],
        limit=10
    ))
    for s in sessions:
        s["_id"] = str(s["_id"])
        s["started_at"] = s["started_at"].isoformat()
        if s.get("ended_at"):
            s["ended_at"] = s["ended_at"].isoformat()
    return jsonify({"sessions": sessions})
