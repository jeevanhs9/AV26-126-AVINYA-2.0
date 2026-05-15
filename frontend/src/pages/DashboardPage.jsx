import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext";
import { getAnalytics, getSessions } from "../utils/api";
import Sidebar from "../components/Sidebar/Sidebar";
import {
  BookOpen,
  Zap,
  Star,
  ChevronRight,
  Target,
  Clock,
  TrendingUp,
  Sparkles,
  GraduationCap,
  Orbit,
  Bot,
  Rocket,
  PlayCircle,
  History,
  Trophy,
} from "lucide-react";

const MODES = [
  {
    id: "beginner",
    label: "Beginner",
    desc: "Simple language & analogies",
    icon: "🌱",
    panelClass: "border-[#55C6BE]/35 bg-[linear-gradient(135deg,rgba(85,198,190,0.18),rgba(132,220,198,0.08),rgba(255,255,255,0.03))]",
    accentClass: "text-[#8DE2D6]",
    buttonClass: "from-[#27978F] to-[#55C6BE]",
    prompt: "We will keep the lesson calm, clear, and analogy-first.",
    helper: "Best when you want confidence before complexity.",
    previewTitle: "ARIA will teach like a patient coach",
    previewCopy:
      "You will get simpler words, relatable examples, slower pacing, and frequent clarity checks before moving ahead.",
    bullets: ["Simple definitions first", "Real-world analogies", "Shorter explanation steps"],
    quickTopics: ["Python basics for beginners", "What is recursion simply?", "Learn SQL from scratch"],
  },
  {
    id: "visual",
    label: "Visual",
    desc: "Mental pictures & diagrams",
    icon: "👁️",
    panelClass: "border-[#69B7FF]/38 bg-[linear-gradient(135deg,rgba(72,149,239,0.18),rgba(105,183,255,0.08),rgba(255,255,255,0.03))]",
    accentClass: "text-[#96CDFF]",
    buttonClass: "from-[#327DD8] to-[#69B7FF]",
    prompt: "This lesson will lean on shapes, structure, and visual imagination.",
    helper: "Best when concepts click for you as scenes, flows, or maps.",
    previewTitle: "ARIA will teach like a visual explainer",
    previewCopy:
      "You will get picture-based explanations, spatial comparisons, diagram-style breakdowns, and mental models you can remember.",
    bullets: ["Diagram-style thinking", "Mental models and maps", "Step-by-step visual flow"],
    quickTopics: ["Visualize how sorting works", "Explain neural networks visually", "Make pointers easy with diagrams"],
  },
  {
    id: "technical",
    label: "Technical",
    desc: "Deep dives & code examples",
    icon: "⚙️",
    panelClass: "border-[#82A8FF]/35 bg-[linear-gradient(135deg,rgba(58,96,175,0.18),rgba(130,168,255,0.08),rgba(255,255,255,0.03))]",
    accentClass: "text-[#B3C8FF]",
    buttonClass: "from-[#315DAB] to-[#82A8FF]",
    prompt: "We will optimize for correctness, terminology, and internal mechanics.",
    helper: "Best when you want precision, implementation detail, and edge cases.",
    previewTitle: "ARIA will teach like a senior engineer",
    previewCopy:
      "You will get deeper terminology, worked examples, system reasoning, tradeoffs, and implementation-focused explanations.",
    bullets: ["Detailed mechanics", "Precise terms and logic", "Code-oriented examples"],
    quickTopics: ["How React reconciliation works", "Binary search tree internals", "Explain database indexing technically"],
  },
  {
    id: "exam",
    label: "Exam Prep",
    desc: "Focused & time-efficient",
    icon: "🎯",
    panelClass: "border-[#F2C14E]/38 bg-[linear-gradient(135deg,rgba(242,193,78,0.18),rgba(232,122,93,0.08),rgba(255,255,255,0.03))]",
    accentClass: "text-[#F7D786]",
    buttonClass: "from-[#D9A63A] to-[#E87A5D]",
    prompt: "This lesson will stay tight, high-yield, and revision-friendly.",
    helper: "Best when you need fast recall, priorities, and likely question patterns.",
    previewTitle: "ARIA will teach like an exam strategist",
    previewCopy:
      "You will get important points first, shortcut memory cues, rapid checks, common mistakes, and revision-style explanation blocks.",
    bullets: ["High-yield coverage", "Common traps and fixes", "Quick revision checkpoints"],
    quickTopics: ["Top SQL joins for interview prep", "Revision for operating systems", "Exam-style DSA recap"],
  },
  {
    id: "socratic",
    label: "Socratic",
    desc: "Questions that guide you to insight",
    icon: "💡",
    panelClass: "border-[#E87A5D]/38 bg-[linear-gradient(135deg,rgba(232,122,93,0.18),rgba(255,160,122,0.08),rgba(255,255,255,0.03))]",
    accentClass: "text-[#FFB097]",
    buttonClass: "from-[#D46B51] to-[#F0A37A]",
    prompt: "The lesson will move through hints, questions, and guided discovery.",
    helper: "Best when you want to think actively instead of only listening.",
    previewTitle: "ARIA will teach like a thoughtful mentor",
    previewCopy:
      "You will get probing questions, nudges instead of instant answers, checkpoints for your reasoning, and guided self-discovery.",
    bullets: ["Guided questions first", "Hints before answers", "Reasoning-led learning"],
    quickTopics: ["Teach recursion Socratically", "Guide me to derive Newton's laws", "Help me reason through linked lists"],
  },
];

const SUGGESTED_TOPICS = [
  "Python Fundamentals",
  "Machine Learning Basics",
  "Data Structures",
  "JavaScript ES6+",
  "React.js",
  "SQL & Databases",
  "Linear Algebra",
  "Neural Networks",
  "Git & Version Control",
  "System Design",
];

export default function DashboardPage() {
  const { student } = useStudent();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [topic, setTopic] = useState("");
  const [mode, setMode] = useState(student?.preferences?.teaching_mode || "beginner");

  useEffect(() => {
    if (student?._id) {
      Promise.all([getAnalytics(student._id), getSessions(student._id)])
        .then(([analyticsRes, sessionsRes]) => {
          setAnalytics(analyticsRes.data);
          setSessions(sessionsRes.data.sessions || []);
        })
        .catch(() => {});
    }
  }, [student]);

  const handleStart = () => {
    if (!topic.trim()) return;
    navigate("/teach", { state: { topic: topic.trim(), mode } });
  };

  const stats = analytics?.overview || {};
  const selectedMode = MODES.find((item) => item.id === mode) || MODES[0];
  const visibleTopics = topic.trim() ? selectedMode.quickTopics : SUGGESTED_TOPICS.slice(0, 6);
  const latestSession = sessions[0];
  const weakTopics = analytics?.learning_profile?.weak_topics || [];

  const handleResumeSession = (session) => {
    const resumeTopic = session?.topic?.trim();
    if (!resumeTopic) return;
    navigate("/teach", { state: { topic: resumeTopic, mode: session?.teaching_mode || mode } });
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-64 flex-1 space-y-8 bg-[radial-gradient(circle_at_top_left,_rgba(36,94,79,0.18),_transparent_26%),radial-gradient(circle_at_top_right,_rgba(230,178,62,0.12),_transparent_20%),linear-gradient(180deg,#06131A_0%,#0C1D24_45%,#102831_100%)] p-8">
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="education-card education-card--hero relative overflow-hidden rounded-[2rem] p-8">
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#F5E7B7]">
                  <GraduationCap size={14} />
                  Learning Studio
                </div>
                <h1 className="font-display text-4xl font-bold leading-tight text-white">
              Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
                  <span className="aria-gradient">{student?.name?.split(" ")[0]}</span>
                </h1>
                <p className="mt-3 max-w-2xl font-body text-[15px] leading-7 text-[#C4D3DA]">
                  Step into a brighter classroom experience with guided lessons, visual teaching styles, and an AI mentor designed to feel focused, calm, and inspiring.
                </p>
              </div>
              <div className="glass flex items-center gap-2 rounded-xl px-4 py-2">
                <Zap size={16} className="text-[#F2C14E]" />
                <span className="font-display text-sm font-medium text-white">{stats.streak_days || 0} day streak</span>
              </div>
            </div>

            <div className="relative z-10 mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { icon: BookOpen, title: "Concept-first learning", text: "Lessons are shaped into easier, clearer steps." },
                { icon: Orbit, title: "Adaptive teaching", text: `ARIA switches into ${selectedMode.label.toLowerCase()} mode instantly.` },
                { icon: Rocket, title: "Momentum builders", text: "Quick topic starters keep you moving without friction." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl border border-white/12 bg-[#0B2027]/70 p-4 backdrop-blur-sm">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1D4E57]/70 text-[#8DE2D6]">
                    <Icon size={18} />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#AFC3CB]">{text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="education-card relative overflow-hidden rounded-[2rem] p-6">
            <div className="absolute -right-6 top-6 h-24 w-24 rounded-full bg-[#F2C14E]/20 blur-2xl" />
            <div className="absolute bottom-0 left-0 h-28 w-28 rounded-full bg-[#55C6BE]/20 blur-2xl" />

            <div className="relative z-10">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-[#E8D9AA]">AI Mentor</p>
                  <h2 className="mt-2 font-display text-2xl font-bold text-white">Meet ARIA</h2>
                </div>
                <div className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-[#C6DBE2]">
                  Dashboard companion
                </div>
              </div>

              <div className="dashboard-bot mx-auto mb-5">
                <div className="dashboard-bot__halo" />
                <div className="dashboard-bot__orbit dashboard-bot__orbit--one" />
                <div className="dashboard-bot__orbit dashboard-bot__orbit--two" />
                <div className="dashboard-bot__body">
                  <div className="dashboard-bot__antenna" />
                  <div className="dashboard-bot__head">
                    <div className="dashboard-bot__face">
                      <span className="dashboard-bot__eye" />
                      <span className="dashboard-bot__eye" />
                    </div>
                    <div className="dashboard-bot__cheeks" />
                  </div>
                  <div className="dashboard-bot__torso">
                    <Bot size={28} className="text-[#EAFBFF]" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/12 bg-[#0A1E25]/80 p-4">
                <p className="font-display text-sm font-semibold text-white">{selectedMode.previewTitle}</p>
                <p className="mt-2 text-sm leading-6 text-[#B6CBD3]">{selectedMode.previewCopy}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Sessions", value: stats.total_sessions || 0, icon: Clock, color: "text-[#8DE2D6]" },
            { label: "Topics Learned", value: stats.topics_covered || 0, icon: BookOpen, color: "text-[#BEE67E]" },
            { label: "Avg Quiz Score", value: `${stats.avg_quiz_score || 0}%`, icon: Target, color: "text-[#F2C14E]" },
            { label: "Total Chats", value: stats.total_messages || 0, icon: TrendingUp, color: "text-[#8AB4FF]" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="education-card rounded-2xl p-5">
              <div className="mb-3 flex items-center justify-between">
                <Icon size={18} className={color} />
                <span className="font-body text-xs text-[#9BB4BD]">{label}</span>
              </div>
              <p className={`font-display text-2xl font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="education-card rounded-[2rem] p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#E8D9AA]">Continue learning</div>
                <h2 className="mt-2 font-display text-2xl font-bold text-white">
                  {latestSession ? latestSession.topic : "Start your next lesson"}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-[#AEC4CB]">
                  {latestSession
                    ? `ARIA can pick up from your recent ${latestSession.teaching_mode || "guided"} session and continue the concept flow with the same learner context.`
                    : "Choose a topic, pick a teaching style, and launch a guided classroom session that feels ready for a polished prototype demo."}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#10242C] px-4 py-3 text-right">
                <div className="text-xs uppercase tracking-[0.18em] text-[#8FAAB3]">Learning streak</div>
                <div className="mt-1 font-display text-2xl font-bold text-[#F2C14E]">{stats.streak_days || 0}d</div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#0E2027] p-4">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#55C6BE]/15 text-[#8DE2D6]">
                  <History size={18} />
                </div>
                <div className="font-display text-sm font-semibold text-white">Recent session memory</div>
                <p className="mt-2 text-sm leading-6 text-[#A8BEC5]">
                  {latestSession?.lesson_progress_note || "ARIA will build a running lesson memory once you begin a classroom session."}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0E2027] p-4">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2C14E]/15 text-[#F7D786]">
                  <Trophy size={18} />
                </div>
                <div className="font-display text-sm font-semibold text-white">Prototype-ready strengths</div>
                <p className="mt-2 text-sm leading-6 text-[#A8BEC5]">
                  Step-by-step teaching, topic adaptation, transcript tracking, quiz flow, and session analytics are already connected.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0E2027] p-4">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#69B7FF]/15 text-[#96CDFF]">
                  <BookOpen size={18} />
                </div>
                <div className="font-display text-sm font-semibold text-white">Suggested recovery topics</div>
                <p className="mt-2 text-sm leading-6 text-[#A8BEC5]">
                  {weakTopics.length > 0 ? weakTopics.join(", ") : "Complete more lessons and quizzes to generate targeted recovery recommendations."}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              {latestSession && (
                <button
                  type="button"
                  onClick={() => handleResumeSession(latestSession)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#27978F] to-[#55C6BE] px-5 py-3 font-display font-semibold text-white transition-all hover:-translate-y-0.5"
                >
                  <PlayCircle size={18} />
                  Resume latest session
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate("/analytics")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-[#D2E1E6] transition-all hover:bg-white/[0.07]"
              >
                View analytics
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="education-card rounded-[2rem] p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#55C6BE]/15 text-[#8DE2D6]">
                <History size={18} />
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#E8D9AA]">Recent lessons</div>
                <h2 className="mt-1 font-display text-xl font-bold text-white">Session timeline</h2>
              </div>
            </div>

            <div className="space-y-3">
              {sessions.length > 0 ? (
                sessions.slice(0, 4).map((session) => (
                  <button
                    key={session._id}
                    type="button"
                    onClick={() => handleResumeSession(session)}
                    className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#10242C] px-4 py-4 text-left transition-all hover:border-[#55C6BE]/30 hover:bg-[#143039]"
                  >
                    <div>
                      <div className="font-display text-sm font-semibold text-white">{session.topic}</div>
                      <div className="mt-1 text-xs capitalize text-[#8FAAB3]">
                        {session.teaching_mode || "beginner"} mode
                        {" · "}
                        {session.ended_at ? "Completed" : "In progress"}
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-[#8DE2D6]" />
                  </button>
                ))
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#10242C] px-4 py-8 text-center text-sm text-[#9FB6BE]">
                  Your recent lesson timeline will appear here after you start learning with ARIA.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={`education-card rounded-2xl border p-6 ${selectedMode.panelClass}`}>
          <h2 className="mb-5 flex items-center gap-2 font-display text-xl font-bold text-white">
            <Sparkles size={20} className={selectedMode.accentClass} />
            Start a New Lesson
          </h2>

          <div className="mb-6 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div className={`mb-2 font-display text-sm font-semibold ${selectedMode.accentClass}`}>{selectedMode.prompt}</div>
              <p className="text-sm text-[#BDD0D7]">{selectedMode.helper}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0A1D24]/90 p-4">
              <div className="mb-3 flex items-center gap-3">
                <div className="text-2xl">{selectedMode.icon}</div>
                <div>
                  <div className="font-display text-sm font-semibold text-white">{selectedMode.previewTitle}</div>
                  <div className={`text-xs uppercase tracking-[0.18em] ${selectedMode.accentClass}`}>{selectedMode.label} mode</div>
                </div>
              </div>
              <p className="text-sm leading-6 text-[#B9CBD1]">{selectedMode.previewCopy}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {selectedMode.bullets.map((bullet) => (
                  <span
                    key={bullet}
                    className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-[#D9ECEF]"
                  >
                    {bullet}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mb-5">
            <label className="mb-2 block font-body text-xs uppercase tracking-wider text-[#9499B7]">
              What do you want to learn?
            </label>
            <div className="flex gap-3">
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleStart()}
                placeholder="e.g. Python decorators, Sorting algorithms..."
                className="flex-1 rounded-xl border border-[#33515B] bg-[#0C2027] px-4 py-3 font-body text-white placeholder-[#7F9AA4] transition-all focus:border-[#55C6BE] focus:outline-none"
              />
              <button
                onClick={handleStart}
                disabled={!topic.trim()}
                className={`rounded-xl bg-gradient-to-r px-6 py-3 font-display font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] disabled:translate-y-0 disabled:scale-100 disabled:opacity-40 ${selectedMode.buttonClass}`}
              >
                Start {selectedMode.label.toLowerCase()} lesson -&gt;
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {visibleTopics.map((t) => (
                <button
                  key={t}
                  onClick={() => setTopic(t)}
                  className="rounded-lg bg-[#11252D] px-3 py-1 text-xs font-body text-[#A5BCC4] transition-all hover:bg-[#55C6BE]/20 hover:text-white"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-3 block font-body text-xs uppercase tracking-wider text-[#9499B7]">Teaching Style</label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    mode === m.id
                      ? `${m.panelClass} shadow-[0_14px_35px_-18px_rgba(85,198,190,0.8)]`
                      : "border-[#294751] bg-[#0B1D24] hover:border-[#55C6BE]/40"
                  }`}
                >
                  <div className="mb-2 text-2xl">{m.icon}</div>
                  <p className="font-display text-sm font-semibold text-white">{m.label}</p>
                  <p className="mt-1 font-body text-xs text-[#9AB2BA]">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {analytics?.recommendations?.length > 0 && (
          <div className="education-card rounded-2xl p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
              <Star size={18} className="text-[#F2C14E]" />
              Recommended for You
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {analytics.recommendations.slice(0, 4).map((rec) => (
                <button
                  key={rec}
                  onClick={() => {
                    setTopic(rec);
                  }}
                  className="group flex items-center justify-between rounded-xl border border-transparent bg-[#10242C] px-4 py-3 text-left transition-all hover:border-[#55C6BE]/30 hover:bg-[#55C6BE]/10"
                >
                  <span className="font-body text-sm text-[#A7BEC5] transition-all group-hover:text-white">{rec}</span>
                  <ChevronRight size={14} className="text-[#8FB0BB] transition-all group-hover:text-[#55C6BE]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
