"""
MongoDB Schema Definitions (used as validation + documentation)
Collections: students, sessions, messages, quizzes, quiz_results
"""

from copy import deepcopy

STUDENT_SCHEMA = {
    "_id": "ObjectId",
    "name": "str",
    "username": "str",
    "password": "str",
    "created_at": "datetime",
    "preferences": {
        "teaching_mode": "str",   # beginner | visual | technical | exam | socratic
        "difficulty": "str",      # easy | medium | hard
        "topics_of_interest": ["str"]
    },
    "progress": {
        "topics_covered": ["str"],
        "quiz_scores": [{"topic": "str", "score": "float", "date": "datetime"}],
        "total_sessions": "int",
        "total_messages": "int",
        "avg_quiz_score": "float",
        "streak_days": "int",
        "last_active": "datetime"
    },
    "recommendations": ["str"]
}

SESSION_SCHEMA = {
    "_id": "ObjectId",
    "student_id": "str",
    "topic": "str",
    "teaching_mode": "str",
    "started_at": "datetime",
    "ended_at": "datetime",
    "messages": ["ObjectId"],
    "summary": "str",
    "concepts_taught": ["str"],
    "doubts_asked": ["str"],
    "teaching_phase": "str",
    "last_student_intent": "str|null",
    "lesson_progress_note": "str",
    "session_memory_summary": "str",
    "turn_count": "int",
}

MESSAGE_SCHEMA = {
    "_id": "ObjectId",
    "session_id": "str",
    "student_id": "str",
    "role": "str",              # user | assistant
    "content": "str",
    "normalized_content": "str|null",
    "input_recovery_confidence": "float|null",
    "timestamp": "datetime",
    "message_type": "str",      # teaching | doubt | quiz | encouragement | conversation
    "topic": "str",
    "student_intent": "str|null"  # doubt | interruption | continue | ...
}

QUIZ_SCHEMA = {
    "_id": "ObjectId",
    "session_id": "str",
    "student_id": "str",
    "topic": "str",
    "difficulty": "str",
    "questions": [
        {
            "question": "str",
            "options": ["str"],
            "correct_answer": "int",    # index
            "explanation": "str"
        }
    ],
    "created_at": "datetime"
}

QUIZ_RESULT_SCHEMA = {
    "_id": "ObjectId",
    "quiz_id": "str",
    "student_id": "str",
    "answers": [{"question_index": "int", "selected": "int", "correct": "bool"}],
    "score": "float",
    "time_taken_seconds": "int",
    "submitted_at": "datetime",
    "feedback": "str"
}

DEMO_STUDENTS = [
    {
        "name": "Alex Jaxon",
        "username": "alex@example.com",
        "email": "alex@example.com",
        "password": "alex123",
        "preferences": {
            "teaching_mode": "visual",
            "difficulty": "easy",
            "topics_of_interest": ["Data Structures", "Machine Learning Basics"],
        },
    },
    {
        "name": "Jeevan HS",
        "username": "jeevan20042002@gmail.com",
        "email": "jeevan20042002@gmail.com",
        "password": "jeevan123",
        "preferences": {
            "teaching_mode": "beginner",
            "difficulty": "easy",
            "topics_of_interest": ["Python Fundamentals", "AI Teaching Systems"],
        },
    },
]


def get_default_student(username, password):
    from datetime import datetime
    return {
        "name": username.split("@")[0].replace(".", " ").title(),
        "username": username,
        "password": password,
        "created_at": datetime.utcnow(),
        "preferences": {
            "teaching_mode": "beginner",
            "difficulty": "easy",
            "topics_of_interest": []
        },
        "progress": {
            "topics_covered": [],
            "quiz_scores": [],
            "total_sessions": 0,
            "total_messages": 0,
            "avg_quiz_score": 0.0,
            "streak_days": 0,
            "last_active": datetime.utcnow()
        },
        "recommendations": []
    }


def get_demo_students():
    from datetime import datetime

    students = []
    for demo in DEMO_STUDENTS:
        base = get_default_student(demo["username"], demo["password"])
        base["name"] = demo["name"]
        base["email"] = demo["email"]
        base["preferences"] = deepcopy(demo["preferences"])
        base["created_at"] = datetime.utcnow()
        students.append(base)
    return students
