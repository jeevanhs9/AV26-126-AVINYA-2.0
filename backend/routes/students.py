from flask import Blueprint, request, jsonify, current_app
from models.schemas import get_default_student
from bson import ObjectId

students_bp = Blueprint("students", __name__)


def serialize(doc):
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    if doc and "password" in doc:
        doc = dict(doc)
        doc.pop("password", None)
    return doc


def _find_student_by_id(db, student_id):
    try:
        student = db.students.find_one({"_id": ObjectId(student_id)})
        if student:
            return student
    except Exception:
        pass
    return db.students.find_one({"_id": student_id})


def _find_legacy_student(db, username):
    legacy_candidates = [
        {"name": username},
        {"name": username.replace(".", " ")},
        {"email": username},
    ]
    for query in legacy_candidates:
        student = db.students.find_one(query)
        if student:
            return student
    return None


def _upgrade_legacy_student(db, student, username, password):
    updates = {
        "username": username,
        "password": password,
        "name": student.get("name") or username,
    }
    db.students.update_one({"_id": student["_id"]}, {"$set": updates})
    upgraded = dict(student)
    upgraded.update(updates)
    return upgraded


@students_bp.route("/register", methods=["POST"])
def register():
    data = request.json or {}
    db = current_app.db

    username = data.get("username", "").strip().lower()
    password = data.get("password", "").strip()

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    existing = db.students.find_one({"username": username})
    if not existing:
        existing = _find_legacy_student(db, username)
        if existing:
            existing = _upgrade_legacy_student(db, existing, username, password)

    if existing:
        existing_password = existing.get("password", "")
        if existing_password and existing_password != password:
            return jsonify({"error": "Incorrect password"}), 401
        if not existing_password:
            existing = _upgrade_legacy_student(db, existing, username, password)
        return jsonify({"student": serialize(existing), "existing": True})

    student = get_default_student(username, password)
    result = db.students.insert_one(student)
    student["_id"] = str(result.inserted_id)

    return jsonify({"student": serialize(student), "existing": False}), 201


@students_bp.route("/login", methods=["POST"])
def login():
    data = request.json or {}
    db = current_app.db
    username = data.get("username", "").strip().lower()
    password = data.get("password", "").strip()

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    student = db.students.find_one({"username": username})
    if not student:
        legacy_student = _find_legacy_student(db, username)
        if legacy_student:
            student = _upgrade_legacy_student(db, legacy_student, username, password)
    if not student:
        return jsonify({"error": "Student not found"}), 404

    if student.get("password") != password:
        return jsonify({"error": "Incorrect password"}), 401

    return jsonify({"student": serialize(student)})


@students_bp.route("/<student_id>", methods=["GET"])
def get_student(student_id):
    db = current_app.db
    student = _find_student_by_id(db, student_id)
    if not student:
        return jsonify({"error": "Not found"}), 404
    return jsonify({"student": serialize(student)})


@students_bp.route("/<student_id>/preferences", methods=["PUT"])
def update_preferences(student_id):
    data = request.json
    db = current_app.db

    updates = {}
    if "teaching_mode" in data:
        updates["preferences.teaching_mode"] = data["teaching_mode"]
    if "difficulty" in data:
        updates["preferences.difficulty"] = data["difficulty"]

    try:
        query = {"_id": ObjectId(student_id)}
    except Exception:
        query = {"_id": student_id}

    db.students.update_one(query, {"$set": updates})
    return jsonify({"success": True})
