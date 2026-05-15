import axios from "axios";

export const API_BASE_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

const API = axios.create({
  baseURL: API_BASE_URL,
});

export const buildLiveSocketUrl = ({ studentId, topic, teachingMode, sessionId }) => {
  const socketBase = API_BASE_URL.replace(/^http/, "ws").replace(/\/api$/, "");
  const params = new URLSearchParams({
    student_id: studentId,
    topic,
    teaching_mode: teachingMode,
  });
  if (sessionId) params.set("session_id", sessionId);
  return `${socketBase}/ws/live-teacher?${params.toString()}`;
};

// Students
export const registerStudent = (username, password) =>
  API.post("/students/register", { username, password });

export const loginStudent = (username, password) =>
  API.post("/students/login", { username, password });

export const updatePreferences = (studentId, prefs) =>
  API.put(`/students/${studentId}/preferences`, prefs);

// Chat / Sessions
export const startSession = (studentId, topic, teachingMode) =>
  API.post("/chat/session/start", { student_id: studentId, topic, teaching_mode: teachingMode });

export const sendMessage = (studentId, sessionId, message, teachingMode) =>
  API.post("/chat/message", {
    student_id: studentId,
    session_id: sessionId,
    message,
    ...(teachingMode ? { teaching_mode: teachingMode } : {}),
  });

export const endSession = (sessionId, studentId) =>
  API.post(`/chat/session/${sessionId}/end`, { student_id: studentId });

export const getHistory = (sessionId) =>
  API.get(`/chat/session/${sessionId}/history`);

// Quiz
export const generateQuiz = (studentId, sessionId, topic, concepts, numQuestions = 5) =>
  API.post("/quiz/generate", { student_id: studentId, session_id: sessionId, topic, concepts, num_questions: numQuestions });

export const submitQuiz = (quizId, studentId, answers, timeTaken) =>
  API.post("/quiz/submit", { quiz_id: quizId, student_id: studentId, answers, time_taken_seconds: timeTaken });

export const getQuizHistory = (studentId) =>
  API.get(`/quiz/history/${studentId}`);

// Analytics
export const getAnalytics = (studentId) =>
  API.get(`/analytics/student/${studentId}`);

export const getSessions = (studentId) =>
  API.get(`/analytics/sessions/${studentId}`);
