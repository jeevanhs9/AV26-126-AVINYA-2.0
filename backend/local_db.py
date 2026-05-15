import json
import os
from copy import deepcopy
from datetime import datetime
from threading import RLock

from bson import ObjectId
from models.schemas import get_demo_students


DATETIME_FIELDS = {
    "students": {"created_at", "progress.last_active"},
    "sessions": {"started_at", "ended_at"},
    "messages": {"timestamp"},
    "quizzes": {"created_at"},
    "quiz_results": {"submitted_at"},
}


def _to_storage(value):
    if isinstance(value, datetime):
        return {"__type__": "datetime", "value": value.isoformat()}
    if isinstance(value, list):
        return [_to_storage(item) for item in value]
    if isinstance(value, dict):
        return {key: _to_storage(val) for key, val in value.items()}
    return value


def _from_storage(value):
    if isinstance(value, dict):
        if value.get("__type__") == "datetime":
            return datetime.fromisoformat(value["value"])
        return {key: _from_storage(val) for key, val in value.items()}
    if isinstance(value, list):
        return [_from_storage(item) for item in value]
    return value


def _split_path(path):
    return path.split(".") if isinstance(path, str) else [path]


def _normalize_value(value):
    if isinstance(value, ObjectId):
        return str(value)
    return value


def _get_nested(doc, path, default=None):
    current = doc
    for part in _split_path(path):
        if not isinstance(current, dict) or part not in current:
            return default
        current = current[part]
    return current


def _set_nested(doc, path, value):
    current = doc
    parts = _split_path(path)
    for part in parts[:-1]:
        if part not in current or not isinstance(current[part], dict):
            current[part] = {}
        current = current[part]
    current[parts[-1]] = value


def _matches(doc, query):
    for key, expected in (query or {}).items():
        actual = _get_nested(doc, key)
        if isinstance(expected, dict):
            if "$gte" in expected:
                threshold = _normalize_value(expected["$gte"])
                if actual is None or actual < threshold:
                    return False
            else:
                return False
        else:
            if _normalize_value(actual) != _normalize_value(expected):
                return False
    return True


class LocalInsertResult:
    def __init__(self, inserted_id):
        self.inserted_id = inserted_id


class LocalCollection:
    def __init__(self, db, name):
        self.db = db
        self.name = name

    def find_one(self, query):
        with self.db.lock:
            for doc in self.db.data[self.name]:
                if _matches(doc, query):
                    return deepcopy(doc)
        return None

    def find(self, query=None, sort=None, limit=0):
        with self.db.lock:
            results = [deepcopy(doc) for doc in self.db.data[self.name] if _matches(doc, query or {})]

        if sort:
            for field, direction in reversed(sort):
                reverse = direction == -1
                results.sort(key=lambda doc: _get_nested(doc, field), reverse=reverse)

        if limit:
            results = results[:limit]
        return results

    def insert_one(self, doc):
        stored = deepcopy(doc)
        inserted_id = str(stored.get("_id") or ObjectId())
        stored["_id"] = inserted_id
        with self.db.lock:
            self.db.data[self.name].append(stored)
            self.db._save()
        return LocalInsertResult(inserted_id)

    def update_one(self, query, update):
        with self.db.lock:
            docs = self.db.data[self.name]
            for index, doc in enumerate(docs):
                if not _matches(doc, query):
                    continue

                if "$set" in update:
                    for path, value in update["$set"].items():
                        _set_nested(doc, path, value)

                if "$inc" in update:
                    for path, value in update["$inc"].items():
                        current = _get_nested(doc, path, 0) or 0
                        _set_nested(doc, path, current + value)

                if "$push" in update:
                    for path, value in update["$push"].items():
                        current = _get_nested(doc, path, [])
                        if not isinstance(current, list):
                            current = []
                        current.append(value)
                        _set_nested(doc, path, current)

                if "$addToSet" in update:
                    for path, value in update["$addToSet"].items():
                        current = _get_nested(doc, path, [])
                        if not isinstance(current, list):
                            current = []
                        if value not in current:
                            current.append(value)
                        _set_nested(doc, path, current)

                docs[index] = doc
                self.db._save()
                break


class LocalDB:
    def __init__(self, file_path):
        self.file_path = file_path
        self.lock = RLock()
        self.data = self._load()
        self._ensure_demo_students()

        self.students = LocalCollection(self, "students")
        self.sessions = LocalCollection(self, "sessions")
        self.messages = LocalCollection(self, "messages")
        self.quizzes = LocalCollection(self, "quizzes")
        self.quiz_results = LocalCollection(self, "quiz_results")

    def _empty(self):
        return {
            "students": [],
            "sessions": [],
            "messages": [],
            "quizzes": [],
            "quiz_results": [],
        }

    def _load(self):
        if not os.path.exists(self.file_path):
            return self._empty()
        with open(self.file_path, "r", encoding="utf-8") as fh:
            raw = json.load(fh)
        data = self._empty()
        data.update(raw)
        return _from_storage(data)

    def _save(self):
        os.makedirs(os.path.dirname(self.file_path), exist_ok=True)
        with open(self.file_path, "w", encoding="utf-8") as fh:
            json.dump(_to_storage(self.data), fh, indent=2)

    def _ensure_demo_students(self):
        existing_students = self.data.setdefault("students", [])
        demos = get_demo_students()

        for demo in demos:
            username = demo.get("username")
            email = demo.get("email")
            matched = None

            for student in existing_students:
                if student.get("username") == username or student.get("email") == email or student.get("name") == demo.get("name"):
                    matched = student
                    break

            if matched:
                matched.setdefault("username", username)
                matched.setdefault("email", email)
                matched["password"] = demo["password"]
                matched.setdefault("name", demo["name"])
                matched.setdefault("preferences", demo["preferences"])
                matched.setdefault("recommendations", [])
                matched.setdefault("progress", demo["progress"])
            else:
                existing_students.append(demo)

        self._save()
