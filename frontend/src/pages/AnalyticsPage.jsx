import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext";
import { getAnalytics, getSessions } from "../utils/api";
import Sidebar from "../components/Sidebar/Sidebar";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";
import {
  TrendingUp,
  BookOpen,
  Target,
  Star,
  Clock,
  CheckCircle,
  AlertCircle,
  BrainCircuit,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const MODE_LABELS = {
  beginner: "Beginner",
  visual: "Visual",
  technical: "Technical",
  exam: "Exam Prep",
  socratic: "Socratic",
};

function CustomTooltip({ active, payload, label }) {
  if (active && payload?.length) {
    return (
      <div className="glass rounded-xl px-3 py-2 text-sm">
        <p className="font-body text-[#9499B7]">{label}</p>
        <p className="font-display font-bold text-[#6C63FF]">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="glass rounded-2xl p-5 text-center">
      <Icon size={20} className="mx-auto mb-2" style={{ color }} />
      <p className="font-display text-2xl font-bold text-white" style={{ color }}>
        {value}
      </p>
      <p className="mt-1 font-body text-xs text-[#9499B7]">{label}</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const { student } = useStudent();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (student?._id) {
      Promise.all([getAnalytics(student._id), getSessions(student._id)])
        .then(([aRes, sRes]) => {
          setAnalytics(aRes.data);
          setSessions(sRes.data.sessions);
        })
        .finally(() => setLoading(false));
    }
  }, [student]);

  const {
    overview = {},
    recent_scores = [],
    topic_performance = [],
    recommendations = [],
    learning_profile = {},
    teaching_recommendation = {},
    teaching_mode = "beginner",
  } = analytics || {};

  const chartData = recent_scores.slice(-10).map((s) => ({
    name: s.topic.split(" ")[0],
    score: s.score,
  }));

  const radarData = topic_performance.slice(0, 6).map((t) => ({
    topic: t.topic.split(" ")[0],
    score: t.avg_score,
  }));

  const weakestTopics = learning_profile.weak_topics || [];
  const strongestTopics = learning_profile.strong_topics || [];

  const masterySummary = useMemo(() => {
    const mastered = topic_performance.filter((t) => t.status === "mastered").length;
    const learning = topic_performance.filter((t) => t.status === "learning").length;
    const review = topic_performance.filter((t) => t.status === "needs_review").length;
    return { mastered, learning, review };
  }, [topic_performance]);

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="ml-64 flex flex-1 items-center justify-center">
          <div className="font-body text-[#9499B7]">Loading your progress...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-64 flex-1 space-y-6 p-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Your Learning Analytics</h1>
          <p className="mt-1 font-body text-[#9499B7]">
            Track progress, find weak areas, and decide how ARIA should adapt teaching for stronger learning across subjects.
          </p>
        </div>

        <div className="grid grid-cols-5 gap-4">
          <StatCard label="Sessions" value={overview.total_sessions || 0} icon={Clock} color="#6C63FF" />
          <StatCard label="Topics" value={overview.topics_covered || 0} icon={BookOpen} color="#00D084" />
          <StatCard label="Avg Score" value={`${overview.avg_quiz_score || 0}%`} icon={Target} color="#F5A623" />
          <StatCard label="Streak" value={`${overview.streak_days || 0}d`} icon={TrendingUp} color="#C084FC" />
          <StatCard label="Chats" value={overview.total_messages || 0} icon={Star} color="#60A5FA" />
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <section className="glass rounded-2xl p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6C63FF]/15 text-[#A59DFF]">
                <BrainCircuit size={20} />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-white">Adaptive teaching profile</h2>
                <p className="text-sm text-[#9EA4C6]">This is the layer that should influence how ARIA teaches next.</p>
              </div>
            </div>

            <div className="mb-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#171B27] p-4">
                <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#8C92B1]">Current teaching mode</div>
                <div className="font-display text-xl font-bold text-white">{MODE_LABELS[teaching_mode] || teaching_mode}</div>
              </div>
              <div className="rounded-2xl border border-[#6C63FF]/25 bg-[linear-gradient(135deg,rgba(108,99,255,0.16),rgba(255,255,255,0.03))] p-4">
                <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#A59DFF]">Recommended next mode</div>
                <div className="font-display text-xl font-bold text-white">
                  {MODE_LABELS[teaching_recommendation.mode] || teaching_recommendation.mode || "Beginner"}
                </div>
                <p className="mt-2 text-sm leading-6 text-[#C4C9E4]">{teaching_recommendation.reason}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#131722] p-5">
              <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#8C92B1]">Learning profile summary</div>
              <p className="text-sm leading-7 text-[#D8DCF0]">{learning_profile.summary || "Complete more quizzes to build an adaptive profile."}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                  <div className="text-xs uppercase tracking-[0.16em] text-[#8C92B1]">Support level</div>
                  <div className="mt-1 font-display text-lg font-semibold text-white">
                    {String(learning_profile.support_level || "building").replaceAll("_", " ")}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                  <div className="text-xs uppercase tracking-[0.16em] text-[#8C92B1]">Pacing</div>
                  <div className="mt-1 font-display text-lg font-semibold text-white">
                    {String(learning_profile.pacing || "steady").replaceAll("_", " ")}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                  <div className="text-xs uppercase tracking-[0.16em] text-[#8C92B1]">Trend</div>
                  <div className="mt-1 font-display text-lg font-semibold text-white">
                    {String(learning_profile.trend || "steady").replaceAll("_", " ")}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="glass rounded-2xl p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5A623]/15 text-[#FFD280]">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-white">What ARIA should do next</h2>
                <p className="text-sm text-[#9EA4C6]">These are the practical teaching changes the AI should follow.</p>
              </div>
            </div>

            <div className="space-y-3">
              {(learning_profile.teaching_actions || []).length > 0 ? (
                learning_profile.teaching_actions.map((action) => (
                  <div key={action} className="rounded-xl border border-white/10 bg-[#131722] px-4 py-3 text-sm leading-7 text-[#D6DAEE]">
                    {action}
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-white/10 bg-[#131722] px-4 py-6 text-center text-sm text-[#9DA3C3]">
                  Complete more learning activity to generate adaptive teaching actions.
                </div>
              )}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4">
                <div className="mb-2 text-xs uppercase tracking-[0.16em] text-rose-200">Weak topics to reteach</div>
                <div className="flex flex-wrap gap-2">
                  {weakestTopics.length > 0 ? weakestTopics.map((topic) => (
                    <span key={topic} className="rounded-full border border-rose-400/20 bg-rose-500/10 px-3 py-1 text-xs text-rose-100">
                      {topic}
                    </span>
                  )) : <span className="text-sm text-rose-100/80">None identified yet</span>}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                <div className="mb-2 text-xs uppercase tracking-[0.16em] text-emerald-200">Strong topics to build on</div>
                <div className="flex flex-wrap gap-2">
                  {strongestTopics.length > 0 ? strongestTopics.map((topic) => (
                    <span key={topic} className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-100">
                      {topic}
                    </span>
                  )) : <span className="text-sm text-emerald-100/80">No mastered topics yet</span>}
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="glass rounded-2xl p-6">
            <h3 className="mb-4 font-display text-xl font-semibold text-white">Quiz Score Trend</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={chartData}>
                  <XAxis dataKey="name" tick={{ fill: "#9499B7", fontSize: 11, fontFamily: "DM Sans" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#9499B7", fontSize: 11, fontFamily: "DM Sans" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="score" stroke="#6C63FF" strokeWidth={2.5} dot={{ fill: "#6C63FF", r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-52 items-center justify-center font-body text-sm text-[#9499B7]">
                Take some quizzes to see your trend.
              </div>
            )}
          </div>

          <div className="glass rounded-2xl p-6">
            <h3 className="mb-4 font-display text-xl font-semibold text-white">Topic Mastery</h3>
            {radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#2A2D3E" />
                  <PolarAngleAxis dataKey="topic" tick={{ fill: "#9499B7", fontSize: 10, fontFamily: "DM Sans" }} />
                  <Radar dataKey="score" stroke="#6C63FF" fill="#6C63FF" fillOpacity={0.22} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-52 items-center justify-center font-body text-sm text-[#9499B7]">
                Learn more topics to see mastery coverage.
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="glass rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-white">Topic Breakdown</h3>
              <div className="text-xs text-[#8F94B5]">
                {masterySummary.mastered} mastered, {masterySummary.learning} learning, {masterySummary.review} need review
              </div>
            </div>
            {topic_performance.length > 0 ? (
              <div className="space-y-3">
                {topic_performance.map((t) => (
                  <div key={t.topic} className="flex items-center gap-3">
                    {t.status === "mastered" ? (
                      <CheckCircle size={16} className="shrink-0 text-emerald-400" />
                    ) : t.status === "needs_review" ? (
                      <AlertCircle size={16} className="shrink-0 text-red-400" />
                    ) : (
                      <div className="h-4 w-4 shrink-0 rounded-full border-2 border-[#F5A623]" />
                    )}
                    <div className="flex-1">
                      <div className="mb-1 flex justify-between">
                        <span className="font-body text-sm text-white">{t.topic}</span>
                        <span
                          className="font-display text-sm font-bold"
                          style={{
                            color: t.avg_score >= 80 ? "#00D084" : t.avg_score >= 60 ? "#F5A623" : "#EF4444",
                          }}
                        >
                          {t.avg_score}%
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-[#252836]">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${t.avg_score}%`,
                            background: t.avg_score >= 80 ? "#00D084" : t.avg_score >= 60 ? "#F5A623" : "#EF4444",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center font-body text-sm text-[#9499B7]">No quiz data yet. Take some quizzes.</p>
            )}
          </div>

          <div className="glass rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-white">
                <Star size={16} className="text-[#F5A623]" />
                AI Recommendations
              </h3>
              <button
                type="button"
                onClick={() => navigate("/quiz")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-[#D0D4EA] transition-colors hover:bg-white/[0.08]"
              >
                Open quiz lab
                <ArrowRight size={14} />
              </button>
            </div>
            {recommendations.length > 0 ? (
              <div className="space-y-2">
                {recommendations.map((rec, i) => (
                  <div key={rec} className="group flex items-center gap-3 rounded-xl bg-[#252836] px-4 py-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#6C63FF]/20 font-display text-xs font-bold text-[#6C63FF]">
                      {i + 1}
                    </span>
                    <span className="font-body text-sm text-[#9499B7] transition-all group-hover:text-white">{rec}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center font-body text-sm text-[#9499B7]">
                Complete more lessons and quizzes for personalized recommendations.
              </p>
            )}
          </div>
        </div>

        {sessions.length > 0 && (
          <div className="glass rounded-2xl p-6">
            <h3 className="mb-4 font-display text-xl font-semibold text-white">Recent Sessions</h3>
            <div className="space-y-2">
              {sessions.slice(0, 5).map((s) => (
                <div key={s._id} className="flex items-center justify-between rounded-xl bg-[#252836] px-4 py-3">
                  <div className="flex items-center gap-3">
                    <BookOpen size={16} className="text-[#6C63FF]" />
                    <div>
                      <p className="font-body text-sm text-white">{s.topic}</p>
                      <p className="font-body text-xs capitalize text-[#9499B7]">{s.teaching_mode} mode</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-body text-xs text-[#9499B7]">{new Date(s.started_at).toLocaleDateString()}</p>
                    <p className="font-body text-xs capitalize text-emerald-400">{s.ended_at ? "Completed" : "In progress"}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
