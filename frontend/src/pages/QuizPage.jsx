import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext";
import { generateQuiz, getAnalytics, getQuizHistory, submitQuiz } from "../utils/api";
import Sidebar from "../components/Sidebar/Sidebar";
import {
  AlarmClock,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Circle,
  Medal,
  RefreshCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";

function formatSeconds(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = String(totalSeconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function SetupChip({ children }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs uppercase tracking-[0.18em] text-[#B6BAD6]">
      {children}
    </span>
  );
}

function ResultStat({ label, value, tone = "text-white" }) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
      <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#8F94B5]">{label}</div>
      <div className={`font-display text-2xl font-bold ${tone}`}>{value}</div>
    </div>
  );
}

function TopicPill({ children, onClick, active = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs transition-all ${
        active
          ? "border-[#6C63FF]/60 bg-[#6C63FF]/14 text-white"
          : "border-white/10 bg-white/[0.03] text-[#A6ABCA] hover:border-[#6C63FF]/35 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export default function QuizPage() {
  const { student } = useStudent();
  const location = useLocation();
  const navigate = useNavigate();
  const { topic: initialTopic, sessionId } = location.state || {};

  const [phase, setPhase] = useState("setup");
  const [topic, setTopic] = useState(initialTopic || "");
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentQ, setCurrentQ] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);

  const loadQuizContext = async () => {
    if (!student?._id) return;
    const [analyticsRes, historyRes] = await Promise.all([
      getAnalytics(student._id),
      getQuizHistory(student._id),
    ]);
    setAnalytics(analyticsRes.data);
    setHistory(historyRes.data.results || []);
  };

  useEffect(() => {
    if (!student?._id) return;
    setPageLoading(true);
    loadQuizContext()
      .catch(() => {})
      .finally(() => setPageLoading(false));
  }, [student]);

  useEffect(() => {
    if (phase === "quiz") {
      timerRef.current = setInterval(() => setElapsed((prev) => prev + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const answeredCount = Object.keys(answers).length;
  const progressPct = quiz ? Math.round((answeredCount / quiz.questions.length) * 100) : 0;
  const currentQuestion = quiz?.questions?.[currentQ];

  const analyticsOverview = analytics?.overview || {};
  const topicPerformance = analytics?.topic_performance || [];
  const recommendations = analytics?.recommendations || [];
  const weakTopic = [...topicPerformance].sort((a, b) => a.avg_score - b.avg_score)[0];
  const strongTopic = [...topicPerformance].sort((a, b) => b.avg_score - a.avg_score)[0];

  const suggestedTopics = useMemo(() => {
    const ordered = [
      initialTopic,
      weakTopic?.topic,
      ...(recommendations || []).slice(0, 3),
      ...((analytics?.topics_covered || []).slice(0, 4)),
    ].filter(Boolean);
    return [...new Set(ordered)].slice(0, 8);
  }, [analytics?.topics_covered, initialTopic, recommendations, weakTopic?.topic]);

  const scoreTone = useMemo(() => {
    if (!result) return "text-white";
    if (result.score >= 80) return "text-emerald-400";
    if (result.score >= 60) return "text-[#F5A623]";
    return "text-rose-400";
  }, [result]);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await generateQuiz(student._id, sessionId || null, topic.trim(), [], 5);
      setQuiz(res.data);
      setAnswers({});
      setCurrentQ(0);
      setElapsed(0);
      setResult(null);
      setPhase("quiz");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to generate quiz. Check the backend and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (qIdx, optIdx) => {
    if (answers[qIdx] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    clearInterval(timerRef.current);
    setLoading(true);
    setError("");
    const answersList = Object.entries(answers).map(([questionIndex, selected]) => ({
      question_index: Number(questionIndex),
      selected,
    }));

    try {
      const res = await submitQuiz(quiz.quiz_id, student._id, answersList, elapsed);
      await loadQuizContext().catch(() => {});
      setResult(res.data);
      setPhase("result");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit quiz.");
    } finally {
      setLoading(false);
    }
  };

  const resetToSetup = () => {
    clearInterval(timerRef.current);
    setPhase("setup");
    setQuiz(null);
    setAnswers({});
    setResult(null);
    setElapsed(0);
    setCurrentQ(0);
    setError("");
  };

  const optionClass = (qIdx, optIdx) => {
    const selected = answers[qIdx];
    if (selected === undefined) {
      return "border-white/10 bg-white/[0.03] text-[#D9DCF0] hover:border-[#6C63FF]/55 hover:bg-[#6C63FF]/10";
    }
    if (phase === "quiz") {
      return selected === optIdx
        ? "border-[#6C63FF] bg-[#6C63FF]/16 text-white"
        : "border-white/10 bg-white/[0.03] text-[#848AAA] opacity-50";
    }

    const correct = result?.evaluated?.[qIdx]?.correct_answer;
    if (optIdx === correct) return "border-emerald-500/60 bg-emerald-500/12 text-emerald-300";
    if (selected === optIdx && selected !== correct) return "border-rose-500/60 bg-rose-500/12 text-rose-300";
    return "border-white/10 bg-white/[0.03] text-[#848AAA] opacity-50";
  };

  if (pageLoading) {
    return (
      <div className="flex min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(108,99,255,0.14),_transparent_24%),radial-gradient(circle_at_top_right,_rgba(192,132,252,0.12),_transparent_18%),#090B11]">
        <Sidebar />
        <main className="ml-64 flex flex-1 items-center justify-center">
          <div className="text-[#9499B7]">Loading quiz workspace...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(108,99,255,0.14),_transparent_24%),radial-gradient(circle_at_top_right,_rgba(192,132,252,0.12),_transparent_18%),#090B11]">
      <Sidebar />
      <main className="ml-64 flex-1 px-8 py-8">
        {phase === "setup" && (
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
              <section className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(108,99,255,0.16),rgba(255,255,255,0.04),rgba(12,15,24,0.96))] p-8 shadow-[0_30px_100px_rgba(0,0,0,0.35)]">
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <SetupChip>Assessment to analytics</SetupChip>
                  <SetupChip>Mastery tracking</SetupChip>
                  <SetupChip>5-question sprint</SetupChip>
                </div>

                <div className="mb-8 flex items-start gap-5">
                  <div className="flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-gradient-to-br from-[#6C63FF] to-[#B08BFF] shadow-[0_18px_50px_rgba(108,99,255,0.35)]">
                    <BrainCircuit size={34} className="text-white" />
                  </div>
                  <div>
                    <h1 className="font-display text-5xl font-black tracking-tight text-white">Quiz Studio</h1>
                    <p className="mt-3 max-w-2xl text-lg leading-8 text-[#B4B9D5]">
                      Build a quiz that cleanly feeds the analysis loop: assess understanding, capture timing, store the result, and push it straight into topic mastery.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6C63FF]/15 text-[#A59DFF]">
                      <Target size={20} />
                    </div>
                    <div className="font-display text-lg font-semibold text-white">Targeted</div>
                    <p className="mt-2 text-sm leading-6 text-[#969DBE]">Start from weak areas, lesson topics, or AI recommendations instead of generic practice.</p>
                  </div>
                  <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F5A623]/15 text-[#FFD280]">
                      <AlarmClock size={20} />
                    </div>
                    <div className="font-display text-lg font-semibold text-white">Timed</div>
                    <p className="mt-2 text-sm leading-6 text-[#969DBE]">Response time is recorded so performance isn’t just right or wrong, but also how confidently it was done.</p>
                  </div>
                  <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
                      <BarChart3 size={20} />
                    </div>
                    <div className="font-display text-lg font-semibold text-white">Analysis-ready</div>
                    <p className="mt-2 text-sm leading-6 text-[#969DBE]">Every submitted quiz updates average score, score trend, topic breakdown, and recommendation quality.</p>
                  </div>
                </div>
              </section>

              <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl">
                <div className="mb-6">
                  <h2 className="font-display text-2xl font-bold text-white">Create an analysis-linked quiz</h2>
                  <p className="mt-2 text-sm leading-7 text-[#9BA1C3]">
                    Choose a topic with purpose. ARIA will generate a short quiz that plugs directly into score trend, mastery, and recommendations.
                  </p>
                </div>

                <div className="mb-5 grid gap-3 sm:grid-cols-3">
                  <ResultStat label="Avg score" value={`${analyticsOverview.avg_quiz_score || 0}%`} tone="text-[#FFD280]" />
                  <ResultStat label="Quiz attempts" value={history.length} tone="text-white" />
                  <ResultStat
                    label="Priority topic"
                    value={weakTopic?.topic || "None"}
                    tone={weakTopic ? "text-rose-300" : "text-[#B7BCD9]"}
                  />
                </div>

                <label className="mb-3 block text-xs uppercase tracking-[0.18em] text-[#8C92B1]">Topic to quiz on</label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                  placeholder="Data science, Python functions, recursion..."
                  className="mb-4 w-full rounded-[1.2rem] border border-white/10 bg-[#202431] px-5 py-4 text-lg text-white outline-none placeholder:text-[#747B9D] focus:border-[#6C63FF]"
                />

                {error && (
                  <div className="mb-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={!topic.trim() || loading}
                  className="w-full rounded-[1.2rem] bg-gradient-to-r from-[#6C63FF] to-[#9B8FFF] px-5 py-4 font-display text-lg font-semibold text-white shadow-[0_16px_45px_rgba(108,99,255,0.35)] transition-all hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                >
                  {loading ? "Generating quiz..." : "Generate linked quiz ->"}
                </button>

                <div className="mt-5">
                  <div className="mb-3 text-xs uppercase tracking-[0.18em] text-[#8C92B1]">Recommended starting points</div>
                  <div className="flex flex-wrap gap-2">
                    {suggestedTopics.length > 0 ? (
                      suggestedTopics.map((item) => (
                        <TopicPill key={item} onClick={() => setTopic(item)} active={topic.trim() === item}>
                          {item}
                        </TopicPill>
                      ))
                    ) : (
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#9DA3C3]">
                        Start a few lessons or quizzes to unlock smarter topic suggestions.
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>

            <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
              <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6C63FF]/15 text-[#A59DFF]">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">Why this quiz matters</h3>
                    <p className="text-sm text-[#9EA4C6]">This section mirrors what the analytics dashboard actually needs.</p>
                  </div>
                </div>
                <div className="space-y-3 text-sm leading-7 text-[#C3C8E2]">
                  <div className="rounded-xl border border-white/10 bg-[#131722] px-4 py-3">
                    `Quiz topic` becomes part of topic mastery and recent score trends.
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#131722] px-4 py-3">
                    `Score` updates the student’s average quiz score and topic breakdown.
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#131722] px-4 py-3">
                    `Time taken` gives richer context for confidence and speed.
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#131722] px-4 py-3">
                    `Weak topics` from analytics can immediately become the next quiz target.
                  </div>
                </div>
              </section>

              <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">Recent quiz signals</h3>
                    <p className="text-sm text-[#9EA4C6]">Use recent attempts to decide the next targeted quiz.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/analytics")}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-[#D0D4EA] transition-colors hover:bg-white/[0.08]"
                  >
                    View analytics
                    <ArrowRight size={15} />
                  </button>
                </div>

                <div className="mb-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-[#131722] p-4">
                    <div className="mb-1 text-xs uppercase tracking-[0.18em] text-[#8C92B1]">Weakest area</div>
                    <div className="font-display text-lg font-semibold text-white">{weakTopic?.topic || "No weak topic yet"}</div>
                    <p className="mt-1 text-sm text-[#9EA4C6]">
                      {weakTopic ? `${weakTopic.avg_score}% average across ${weakTopic.attempts} attempt(s).` : "Take a quiz to identify the next review area."}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#131722] p-4">
                    <div className="mb-1 text-xs uppercase tracking-[0.18em] text-[#8C92B1]">Strongest area</div>
                    <div className="font-display text-lg font-semibold text-white">{strongTopic?.topic || "No mastery yet"}</div>
                    <p className="mt-1 text-sm text-[#9EA4C6]">
                      {strongTopic ? `${strongTopic.avg_score}% average. Use this as a confidence benchmark.` : "Mastery will appear after a few completed quizzes."}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {history.length > 0 ? (
                    history.slice(0, 4).map((item) => (
                      <div key={item._id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#131722] px-4 py-3">
                        <div>
                          <div className="font-body text-sm text-white">{item.topic}</div>
                          <div className="text-xs text-[#8E94B6]">{new Date(item.submitted_at).toLocaleString()}</div>
                        </div>
                        <div className="text-right">
                          <div className={`font-display text-lg font-bold ${item.score >= 80 ? "text-emerald-400" : item.score >= 60 ? "text-[#F5A623]" : "text-rose-400"}`}>
                            {item.score}%
                          </div>
                          <div className="text-xs text-[#8E94B6]">{formatSeconds(item.time_taken_seconds || 0)}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-xl border border-white/10 bg-[#131722] px-4 py-6 text-center text-sm text-[#9DA3C3]">
                      No quiz history yet. The first completed quiz will start the analytics trail.
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}

        {phase === "quiz" && quiz && (
          <div className="mx-auto max-w-7xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={resetToSetup}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-[#C8CCE2] transition-colors hover:bg-white/[0.08]"
                  >
                    <ArrowLeft size={15} />
                    Back
                  </button>
                  <SetupChip>{quiz.difficulty} difficulty</SetupChip>
                  <SetupChip>{quiz.questions.length} questions</SetupChip>
                  <SetupChip>Linked to analytics</SetupChip>
                </div>
                <h1 className="font-display text-4xl font-black tracking-tight text-white">{quiz.topic}</h1>
                <p className="mt-2 text-[#9FA5C7]">Complete every question. This attempt becomes part of score trend, topic mastery, and recommendations.</p>
              </div>

              <div className="grid min-w-[240px] grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4 text-center">
                  <div className="mb-1 text-xs uppercase tracking-[0.18em] text-[#8C92B1]">Progress</div>
                  <div className="font-display text-2xl font-bold text-white">{progressPct}%</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4 text-center">
                  <div className="mb-1 text-xs uppercase tracking-[0.18em] text-[#8C92B1]">Time</div>
                  <div className="font-display text-2xl font-bold text-[#FFD280]">{formatSeconds(elapsed)}</div>
                </div>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[0.72fr_1.28fr]">
              <aside className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-white">Question map</h2>
                  <span className="text-sm text-[#9AA0C1]">{answeredCount}/{quiz.questions.length} answered</span>
                </div>
                <div className="mb-5 h-2 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6C63FF] to-[#B08BFF] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="space-y-3">
                  {quiz.questions.map((question, index) => {
                    const answered = answers[index] !== undefined;
                    const active = index === currentQ;
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setCurrentQ(index)}
                        className={`flex w-full items-start gap-3 rounded-[1.3rem] border px-4 py-4 text-left transition-all ${
                          active
                            ? "border-[#6C63FF]/70 bg-[#6C63FF]/14"
                            : "border-white/10 bg-white/[0.03] hover:border-white/20"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold ${
                            answered ? "bg-[#6C63FF] text-white" : "bg-white/8 text-[#B9BEDA]"
                          }`}
                        >
                          {index + 1}
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-sm leading-6 text-white">{question.question}</p>
                          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#8D93B2]">{answered ? "Answered" : "Pending"}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </aside>

              <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-7">
                {error && (
                  <div className="mb-5 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    {error}
                  </div>
                )}

                {currentQuestion && (
                  <>
                    <div className="mb-6">
                      <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#8E93B5]">
                        Question {currentQ + 1} of {quiz.questions.length}
                      </div>
                      <h2 className="max-w-3xl font-display text-3xl font-bold leading-[1.25] text-white">{currentQuestion.question}</h2>
                    </div>

                    <div className="space-y-4">
                      {currentQuestion.options.map((option, optionIndex) => (
                        <button
                          key={optionIndex}
                          type="button"
                          onClick={() => handleAnswer(currentQ, optionIndex)}
                          className={`flex w-full items-start gap-4 rounded-[1.35rem] border px-5 py-4 text-left transition-all ${optionClass(currentQ, optionIndex)}`}
                        >
                          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/20 font-display text-sm font-bold text-[#C9CCF0]">
                            {["A", "B", "C", "D"][optionIndex]}
                          </div>
                          <span className="text-base leading-7">{option}</span>
                        </button>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setCurrentQ((prev) => Math.max(0, prev - 1))}
                        disabled={currentQ === 0}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-[#C5CAE2] transition-colors hover:bg-white/[0.08] disabled:opacity-35"
                      >
                        <ArrowLeft size={15} />
                        Previous
                      </button>

                      {currentQ < quiz.questions.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => setCurrentQ((prev) => Math.min(quiz.questions.length - 1, prev + 1))}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6C63FF] to-[#9B8FFF] px-5 py-3 font-display text-sm font-semibold text-white"
                        >
                          Next
                          <ArrowRight size={15} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSubmit}
                          disabled={answeredCount < quiz.questions.length || loading}
                          className="rounded-xl bg-gradient-to-r from-[#6C63FF] to-[#9B8FFF] px-6 py-3 font-display text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {loading ? "Submitting..." : "Submit Quiz"}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </section>
            </div>
          </div>
        )}

        {phase === "result" && result && quiz && (
          <div className="mx-auto max-w-6xl">
            <section className="mb-6 rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(108,99,255,0.16),rgba(255,255,255,0.04),rgba(12,15,24,0.96))] p-8">
              <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
                <div className="flex flex-col items-center justify-center rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-8 text-center">
                  <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#6C63FF] to-[#B08BFF] shadow-[0_18px_50px_rgba(108,99,255,0.35)]">
                    <Trophy size={40} className="text-white" />
                  </div>
                  <div className={`font-display text-6xl font-black ${scoreTone}`}>{result.score}%</div>
                  <p className="mt-3 text-[#C8CCE2]">{result.correct}/{result.total} correct</p>
                  <p className="mt-2 max-w-sm text-sm leading-7 text-[#9EA4C6]">{result.feedback}</p>
                </div>

                <div className="space-y-5">
                  <div>
                    <div className="mb-2 flex items-center gap-3">
                      <SetupChip>Quiz complete</SetupChip>
                      <SetupChip>{quiz.topic}</SetupChip>
                      <SetupChip>Analytics updated</SetupChip>
                    </div>
                    <h1 className="font-display text-4xl font-black text-white">Performance snapshot</h1>
                    <p className="mt-2 text-[#A7ACCA]">
                      This result has been stored and is now part of the analytics dashboard, recent score trend, and topic mastery breakdown.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <ResultStat label="Accuracy" value={`${result.score}%`} tone={scoreTone} />
                    <ResultStat label="Correct" value={`${result.correct}/${result.total}`} tone="text-white" />
                    <ResultStat label="Time" value={formatSeconds(elapsed)} tone="text-[#FFD280]" />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <ResultStat label="Updated avg score" value={`${analyticsOverview.avg_quiz_score || 0}%`} tone="text-[#A59DFF]" />
                    <ResultStat label="Total attempts" value={history.length} tone="text-white" />
                    <ResultStat label="Current weak area" value={weakTopic?.topic || "None"} tone={weakTopic ? "text-rose-300" : "text-[#B7BCD9]"} />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={resetToSetup}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-[#D0D4EA] transition-colors hover:bg-white/[0.08]"
                    >
                      <RefreshCcw size={15} />
                      New quiz
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/analytics")}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6C63FF] to-[#9B8FFF] px-5 py-3 font-display text-sm font-semibold text-white"
                    >
                      View analytics
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-6 rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6C63FF]/15 text-[#A59DFF]">
                  <Target size={20} />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">Analysis link</h2>
                  <p className="text-sm text-[#9EA4C6]">What this quiz changed in the student’s analysis profile.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[1.4rem] border border-white/10 bg-[#131722] p-4">
                  <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#8F94B5]">Trend signal</div>
                  <p className="text-sm leading-7 text-[#C8CCE2]">
                    The score is now included in the recent quiz trend used by analytics.
                  </p>
                </div>
                <div className="rounded-[1.4rem] border border-white/10 bg-[#131722] p-4">
                  <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#8F94B5]">Topic mastery</div>
                  <p className="text-sm leading-7 text-[#C8CCE2]">
                    `{quiz.topic}` now contributes to attempts, average score, and mastery state.
                  </p>
                </div>
                <div className="rounded-[1.4rem] border border-white/10 bg-[#131722] p-4">
                  <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#8F94B5]">Recommendations</div>
                  <p className="text-sm leading-7 text-[#C8CCE2]">
                    Future AI recommendations can shift based on this result and the updated weak areas.
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6C63FF]/15 text-[#A59DFF]">
                  <Medal size={20} />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">Question review</h2>
                  <p className="text-sm text-[#9EA4C6]">See where the student was strong and where review is needed.</p>
                </div>
              </div>

              <div className="space-y-4">
                {quiz.questions.map((question, questionIndex) => {
                  const evaluation = result.evaluated?.[questionIndex];
                  return (
                    <div key={questionIndex} className="rounded-[1.5rem] border border-white/10 bg-[#131722] p-5">
                      <div className="mb-4 flex items-start gap-3">
                        {evaluation?.correct ? (
                          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-400" />
                        ) : (
                          <XCircle size={20} className="mt-0.5 shrink-0 text-rose-400" />
                        )}
                        <div>
                          <h3 className="font-body text-base font-medium leading-7 text-white">{question.question}</h3>
                          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#8A90B0]">
                            {evaluation?.correct ? "Correct" : "Needs review"}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {question.options.map((option, optionIndex) => (
                          <div
                            key={optionIndex}
                            className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${optionClass(questionIndex, optionIndex)}`}
                          >
                            <div className="mt-0.5">
                              {evaluation?.correct_answer === optionIndex ? (
                                <CheckCircle2 size={18} className="text-emerald-300" />
                              ) : answers[questionIndex] === optionIndex ? (
                                <XCircle size={18} className="text-rose-300" />
                              ) : (
                                <Circle size={18} className="text-[#72789A]" />
                              )}
                            </div>
                            <span className="text-sm leading-7">{option}</span>
                          </div>
                        ))}
                      </div>

                      {!evaluation?.correct && (
                        <div className="mt-4 rounded-xl border border-[#F5A623]/20 bg-[#F5A623]/10 px-4 py-3 text-sm leading-7 text-[#FFE1A8]">
                          {evaluation?.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
