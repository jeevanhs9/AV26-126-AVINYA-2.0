# AI Teacher System Documentation

## 1. Project Overview

### Project Name
AI Teacher System with ARIA (Advanced Reasoning Instructional AI)

### Project Idea
The AI Teacher System is an intelligent learning platform that provides personalized teaching, adaptive quizzes, live lesson interaction, and student progress analytics. The system acts like a virtual teacher that can explain topics step by step, respond to student doubts, adapt its teaching style, and track improvement over time.

### Core Goal
The main goal of the project is to build an AI-powered teaching assistant that can:
- teach students interactively,
- personalize the teaching style,
- assess understanding through quizzes,
- track learning progress,
- and recommend the next learning path.

## 2. Problem Statement

Traditional learning systems usually provide static lessons and generic quizzes. They do not adapt well to:
- different student learning styles,
- doubt-based interruptions,
- weak and strong topic areas,
- or real-time personalized teaching.

This project solves that by building an AI tutor that behaves more like a real teacher than a static content delivery system.

## 3. Main Objectives

- Provide personalized AI teaching for each student.
- Support multiple teaching modes such as beginner, visual, technical, exam, and socratic.
- Maintain session memory and lesson continuity.
- Handle student doubts and interruptions during lessons.
- Generate adaptive quizzes based on student performance.
- Show analytics and recommend how the teaching should adapt next.
- Support both text-based and live voice classroom flows.

## 4. Current Project Scope Implemented

Based on the current codebase, the following modules are already implemented:

### Student management
- Student registration
- Student login
- Demo student accounts
- Student preference updates

### AI teaching system
- Topic-based lesson start
- Teaching mode selection
- Multi-turn chat teaching
- Session tracking
- Teaching phase tracking
- Student intent detection
- Input correction for unclear student questions
- Session summary generation

### Live classroom
- WebSocket-based live teacher session
- Voice playback support
- Optional ElevenLabs TTS integration
- Browser speech synthesis fallback
- Real-time lesson roadmap and transcript updates
- Pause, resume, and auto-continue behavior

### Quiz engine
- Quiz generation by topic
- Adaptive difficulty based on average quiz score
- Quiz submission and scoring
- Feedback generation
- Quiz history storage

### Analytics
- Session counts
- Topic coverage
- Average quiz score
- Recent score trend
- Topic performance breakdown
- Weak-topic and strong-topic identification
- Learning profile generation
- Recommended teaching mode generation
- Personalized next-topic recommendations

### Data layer
- MongoDB primary database support
- Automatic fallback to JSON-based local database if MongoDB is unavailable

## 5. Tech Stack

### Frontend
- React 18
- React Router
- Axios
- Recharts
- Lucide React
- Tailwind-based styling approach

### Backend
- Flask
- Flask-CORS
- Flask-Sock
- PyMongo
- python-dotenv

### AI and voice services
- Google Gemini
- ElevenLabs Text-to-Speech
- Browser Speech Synthesis fallback

### Storage
- MongoDB
- Local JSON fallback database

## 6. High-Level System Architecture

The system follows a frontend-backend architecture.

### Frontend responsibilities
- user login and session persistence,
- dashboard and navigation,
- topic and mode selection,
- live classroom UI,
- quiz UI,
- analytics dashboard.

### Backend responsibilities
- student authentication and profile handling,
- AI chat and lesson session orchestration,
- quiz generation and evaluation,
- analytics calculation,
- live teaching WebSocket handling,
- persistence in MongoDB or local JSON database.

### AI services responsibilities
- generate teacher responses,
- generate quizzes,
- summarize sessions,
- generate recommendations,
- repair unclear student input,
- produce live voice-friendly teacher turns.

## 7. Architecture Flow

1. Student logs in or is auto-registered.
2. Frontend stores the logged-in student in local storage.
3. Student selects topic and teaching mode from the dashboard.
4. Frontend opens either:
   - standard teaching flow using REST APIs, or
   - live classroom flow using WebSocket.
5. Backend creates a lesson session.
6. AI generates the opening lesson response.
7. Student asks doubts or continues the lesson.
8. Backend classifies student intent and updates session memory.
9. AI responds according to lesson phase, mode, and context.
10. Quiz can be generated for the current or selected topic.
11. Quiz results are stored and used to update analytics.
12. Analytics page shows performance, weak topics, and next-step recommendations.

## 8. User Flow

### A. Login flow
1. User enters username and password.
2. If the account exists, the user logs in.
3. If the account does not exist, the system automatically registers the new user.
4. User is redirected to the dashboard.

### B. Dashboard flow
1. Student sees:
   - learning statistics,
   - recent sessions,
   - suggested topics,
   - recommended topics,
   - teaching mode options.
2. Student selects a topic and teaching style.
3. Student starts a lesson.

### C. Standard lesson flow
1. Session is created in the backend.
2. ARIA sends an opening teaching message.
3. Student sends messages or asks doubts.
4. Backend:
   - repairs unclear text if needed,
   - detects student intent,
   - builds turn memory,
   - updates teaching phase,
   - calls Gemini for the next teacher response.
5. Session data and message history are stored.

### D. Live classroom flow
1. Frontend connects to `/ws/live-teacher`.
2. Backend creates or resumes a live lesson session.
3. ARIA sends live classroom bootstrap events.
4. Frontend displays:
   - transcript,
   - current lesson step,
   - current subtopic,
   - understanding level,
   - doubts count,
   - checkpoint progression.
5. Student can:
   - pause voice,
   - resume lesson,
   - ask typed doubts,
   - change teaching mode,
   - enable continuous teaching.

### E. Quiz flow
1. Student opens quiz page.
2. Student selects a topic or uses suggested topics.
3. Backend generates a quiz.
4. Student answers questions.
5. Backend evaluates answers and stores result.
6. Student’s average score and topic history are updated.

### F. Analytics flow
1. Frontend fetches analytics and session history.
2. Backend calculates:
   - overview stats,
   - topic mastery,
   - recent score trend,
   - learning profile,
   - teaching recommendation,
   - AI topic recommendations.
3. Frontend renders the analytics dashboard.

## 9. Teaching Modes Implemented

The system currently supports five teaching modes:

- `beginner`: simple language, slower pacing, easier analogies
- `visual`: picture-like explanation, flows, maps, and structure
- `technical`: precise terminology and deeper explanation
- `exam`: concise, high-yield, test-oriented explanation
- `socratic`: guided learning through questions and hints

These modes affect both the prompt strategy and the frontend experience.

## 10. Intelligent Features Implemented

### Student intent classification
The backend classifies the student message into categories such as:
- doubt,
- interruption,
- understanding,
- continue,
- new direction,
- general.

This helps the teacher decide whether to:
- answer directly,
- resume the lesson,
- slow down,
- change direction,
- or continue to the next step.

### Lesson phase tracking
The system tracks lesson state using:
- intro phase,
- core phase,
- recap phase.

### Input recovery and correction
If the student types unclear or grammatically broken text, the backend attempts to:
- fix spelling,
- recover the intended question,
- preserve the original meaning.

### Session memory
The system stores:
- recent transcript,
- prior topics covered,
- lesson progress note,
- session summary,
- concepts taught,
- previous doubts.

### Subject knowledge layer
There is a structured subject knowledge dataset for topics like:
- Python Fundamentals
- Data Structures
- SQL & Databases
- Data Science
- Machine Learning
- JavaScript ES6+
- Recursion

This helps ARIA teach with:
- learning paths,
- examples,
- misconceptions,
- quick checks,
- real-world relevance.

## 11. Database Design

The backend defines the following main collections:

### Students
Stores:
- name
- username
- password
- preferences
- progress
- recommendations

### Sessions
Stores:
- student id
- topic
- teaching mode
- timestamps
- concepts taught
- doubts asked
- teaching phase
- lesson progress note
- session memory summary
- turn count

### Messages
Stores:
- session id
- student id
- role
- content
- normalized content
- recovery confidence
- message type
- topic
- student intent

### Quizzes
Stores:
- session id
- student id
- topic
- difficulty
- generated questions
- created time

### Quiz Results
Stores:
- quiz id
- student id
- evaluated answers
- score
- time taken
- feedback

## 12. API Summary

### Student APIs
- `POST /api/students/register`
- `POST /api/students/login`
- `GET /api/students/<student_id>`
- `PUT /api/students/<student_id>/preferences`

### Chat APIs
- `POST /api/chat/session/start`
- `POST /api/chat/message`
- `POST /api/chat/session/<session_id>/end`
- `GET /api/chat/session/<session_id>/history`

### Quiz APIs
- `POST /api/quiz/generate`
- `POST /api/quiz/submit`
- `GET /api/quiz/history/<student_id>`

### Analytics APIs
- `GET /api/analytics/student/<student_id>`
- `GET /api/analytics/sessions/<student_id>`

### Health and live APIs
- `GET /`
- `GET /api/health`
- `WS /ws/live-teacher`

## 13. Frontend Pages Implemented

### Login Page
- student sign in
- auto-registration behavior
- demo accounts for presentation

### Dashboard Page
- stats overview
- session resume
- topic selection
- mode selection
- recommendations

### Teacher Page
- launches ARIA live classroom

### Quiz Page
- quiz generation
- quiz attempt
- result view
- analysis-linked summary

### Analytics Page
- learning overview
- score trend chart
- topic mastery chart
- learning profile
- teaching recommendation

## 14. Current Demo Accounts

The project currently seeds demo accounts:

- `alex@example.com / alex123`
- `jeevan20042002@gmail.com / jeevan123`

These are useful for demonstration and presentation.

## 15. Current System Behavior With Missing External Services

The project already has useful fallback behavior:

### If MongoDB is not available
- it switches automatically to a local JSON database.

### If Gemini is not configured
- quiz generation falls back to template-based quiz generation.
- some live teaching responses use structured offline fallback replies.

### If ElevenLabs is not configured
- the system uses browser speech synthesis instead of remote TTS audio.

This is a strong presentation point because the system remains usable even without full cloud configuration.

## 16. Current Strengths of the Project

- Strong full-stack integration
- Personalized teaching modes
- Live classroom experience
- Adaptive lesson flow
- Session memory and context awareness
- Quiz-to-analytics feedback loop
- Graceful database fallback
- Graceful voice fallback
- Demo-ready frontend screens
- Real educational product direction instead of a simple chatbot

## 17. Current Limitations Observed

These are important to mention honestly in documentation or viva:

- Authentication is basic and does not use JWT or secure password hashing yet.
- Some quiz fallback content is generic when Gemini is unavailable.
- Local JSON storage is good for demo and development, but not ideal for production scale.
- Some session records suggest repeated auto-created sessions during testing.
- There is no role separation such as admin, teacher, and student yet.
- There is no advanced analytics persistence like long-term learning plans or recommendation history.
- Voice input is currently text-doubt focused in the live classroom frontend.
- No formal test suite is present in the current project structure.

## 18. Suggested Future Enhancements

- Secure authentication with password hashing and JWT
- Teacher/admin dashboard
- Multi-student classroom support
- Full voice input and speech-to-speech teaching
- Better recommendation engine
- More subject datasets
- More accurate quiz generation and difficulty adaptation
- Attendance and assignment modules
- Exportable progress reports
- Production deployment with cloud database and user management

## 19. Presentation-Ready Project Explanation

### One-line pitch
AI Teacher System is a personalized virtual teaching platform where ARIA teaches students interactively, adapts its explanation style, evaluates understanding through quizzes, and improves teaching using analytics.

### Short explanation
This project is a full-stack AI education platform with a React frontend and Flask backend. It allows students to log in, choose a topic, learn from an AI tutor in different teaching styles, ask doubts during the lesson, take adaptive quizzes, and view analytics about their progress. The system also supports a live classroom mode with voice output and step-based lesson tracking.

### Key innovation points
- adaptive teaching modes,
- live classroom with step-based teaching,
- student doubt handling,
- input recovery for unclear questions,
- quiz plus analytics feedback loop,
- local fallback support for reliability.

## 20. Suggested Presentation Flow

### Slide 1
Project title and team details

### Slide 2
Problem statement

### Slide 3
Objectives of the system

### Slide 4
System architecture

### Slide 5
User flow

### Slide 6
Teaching modes and AI features

### Slide 7
Quiz and analytics engine

### Slide 8
Database and backend design

### Slide 9
Demo walkthrough

### Slide 10
Strengths, limitations, and future scope

## 21. Suggested Demo Flow for Presentation

1. Open login page.
2. Use a demo account.
3. Show dashboard metrics and teaching modes.
4. Start a lesson on a topic like Python Fundamentals or Machine Learning Basics.
5. Show live classroom:
   - roadmap,
   - transcript,
   - mode switching,
   - pause/resume,
   - typed doubt handling.
6. Move to quiz page and generate a quiz.
7. Submit quiz and show result.
8. Open analytics page and show:
   - score trend,
   - weak topics,
   - recommended teaching mode,
   - next topic recommendations.

## 22. Conclusion

The current project is already more than a basic AI chatbot. It is a structured AI learning system with:
- student profiles,
- adaptive lesson flow,
- live lesson interaction,
- intelligent doubt handling,
- assessments,
- and analytics-driven personalization.

It is suitable for academic project presentation because it demonstrates:
- full-stack development,
- AI integration,
- educational personalization,
- real-time interaction,
- and a clear path for future improvement.

## 23. File References

Important implementation files:

- [backend/app.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\app.py)
- [backend/models/schemas.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\models\schemas.py)
- [backend/local_db.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\local_db.py)
- [backend/routes/chat.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\routes\chat.py)
- [backend/routes/students.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\routes\students.py)
- [backend/routes/quiz.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\routes\quiz.py)
- [backend/routes/analytics.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\routes\analytics.py)
- [backend/services/gemini_service.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\services\gemini_service.py)
- [backend/services/live_session.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\services\live_session.py)
- [backend/services/websocket_handler.py](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\backend\services\websocket_handler.py)
- [frontend/src/App.jsx](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\frontend\src\App.jsx)
- [frontend/src/pages/LoginPage.jsx](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\frontend\src\pages\LoginPage.jsx)
- [frontend/src/pages/DashboardPage.jsx](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\frontend\src\pages\DashboardPage.jsx)
- [frontend/src/pages/TeacherPage.jsx](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\frontend\src\pages\TeacherPage.jsx)
- [frontend/src/pages/QuizPage.jsx](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\frontend\src\pages\QuizPage.jsx)
- [frontend/src/pages/AnalyticsPage.jsx](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\frontend\src\pages\AnalyticsPage.jsx)
- [frontend/src/components/teacher/AIClassroom.jsx](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\frontend\src\components\teacher\AIClassroom.jsx)
- [frontend/src/hooks/useVoiceSession.js](C:\Users\JEEVAN HS\Downloads\ai-teacher-system\frontend\src\hooks\useVoiceSession.js)
