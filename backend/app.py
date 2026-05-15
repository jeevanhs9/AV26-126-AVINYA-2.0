from flask import Flask
from flask_cors import CORS
from flask_sock import Sock
from pymongo import MongoClient
from dotenv import load_dotenv
from pymongo.errors import PyMongoError
from routes.chat import chat_bp
from routes.quiz import quiz_bp
from routes.analytics import analytics_bp
from routes.students import students_bp
from local_db import LocalDB
from services.websocket_handler import register_live_socket
import os

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://127.0.0.1:3000"])
sock = Sock(app)

# MongoDB with local fallback when Mongo is not running
mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
client = MongoClient(mongo_uri, serverSelectionTimeoutMS=1500)

try:
    client.admin.command("ping")
    db = client["ai_teacher"]
    app.config["DB_MODE"] = "mongo"
except PyMongoError:
    db = LocalDB(os.path.join(os.path.dirname(__file__), "data", "local_db.json"))
    app.config["DB_MODE"] = "local"

app.db = db

# Blueprints
app.register_blueprint(chat_bp, url_prefix="/api/chat")
app.register_blueprint(quiz_bp, url_prefix="/api/quiz")
app.register_blueprint(analytics_bp, url_prefix="/api/analytics")
app.register_blueprint(students_bp, url_prefix="/api/students")
register_live_socket(sock)

@app.route("/")
def index():
    return {
        "status": "ok",
        "message": "AI Teacher backend is running",
        "frontend_url": "http://localhost:3000",
        "health_url": "/api/health",
        "live_ws_url": "/ws/live-teacher",
        "db_mode": app.config.get("DB_MODE", "unknown"),
    }

@app.route("/api/health")
def health():
    gemini_key = os.getenv("GEMINI_API_KEY", "")
    elevenlabs_key = os.getenv("ELEVENLABS_API_KEY", "")
    return {
        "status": "ok",
        "message": "AI Teacher API running",
        "db_mode": app.config.get("DB_MODE", "unknown"),
        "gemini_configured": bool(gemini_key and "your_gemini_api_key" not in gemini_key),
        "elevenlabs_configured": bool(elevenlabs_key and "your_elevenlabs_api_key" not in elevenlabs_key),
    }

if __name__ == "__main__":
    app.run(debug=True, port=5000)
