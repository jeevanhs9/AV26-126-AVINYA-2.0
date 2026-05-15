import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudent } from "../context/StudentContext";
import { loginStudent, registerStudent } from "../utils/api";
import { Sparkles, BookOpen, Brain, BarChart3, KeyRound, UserRound, ArrowRight } from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Alex Demo", username: "alex@example.com", password: "alex123", note: "Visual learner with active session history" },
  { label: "Jeevan Demo", username: "jeevan20042002@gmail.com", password: "jeevan123", note: "Beginner profile with saved progress" },
];

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { setStudent } = useStudent();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const normalizedUsername = username.trim().toLowerCase();
      let res;

      try {
        res = await loginStudent(normalizedUsername, password);
      } catch (loginErr) {
        const status = loginErr?.response?.status;
        if (status === 404) {
          res = await registerStudent(normalizedUsername, password);
        } else {
          throw loginErr;
        }
      }

      setStudent(res.data.student);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: BookOpen, text: "Step-by-step teaching" },
    { icon: Brain, text: "Adaptive quizzes" },
    { icon: BarChart3, text: "Progress analytics" },
    { icon: Sparkles, text: "Personalized learning" },
  ];

  const fillDemo = (account) => {
    setUsername(account.username);
    setPassword(account.password);
    setError("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#0D0F14]">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#6C63FF]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-[#C084FC]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl mx-4 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-8 text-center md:text-left">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6C63FF] to-[#C084FC] flex items-center justify-center animate-glow shadow-lg shadow-[#6C63FF]/30">
              <Sparkles size={28} className="text-white" />
            </div>
            <div>
              <h1 className="font-display font-black text-3xl text-white">ARIA</h1>
              <p className="text-[#9499B7] text-sm font-body">Advanced Reasoning Instructional AI</p>
            </div>
          </div>

          <div>
            <h2 className="font-display font-bold text-4xl text-white leading-tight mb-4">
              Learn from an AI that <span className="aria-gradient">actually teaches</span>
            </h2>
            <p className="text-[#9499B7] font-body leading-relaxed">
              ARIA is your personal AI teacher. Sign in with a username and password, continue where you left off, and track how your understanding grows over time.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-[#9499B7]">
                <div className="w-7 h-7 rounded-lg bg-[#6C63FF]/20 flex items-center justify-center flex-shrink-0">
                  <Icon size={14} className="text-[#6C63FF]" />
                </div>
                <span className="text-sm font-body">{text}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#274853] bg-[#111D24]/80 p-4">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#EBDDAA]">Presentation-ready demo accounts</div>
            <div className="space-y-3">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.username}
                  type="button"
                  onClick={() => fillDemo(account)}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left transition-all hover:border-[#55C6BE]/35 hover:bg-[#55C6BE]/10"
                >
                  <div>
                    <div className="font-display text-sm font-semibold text-white">{account.label}</div>
                    <div className="mt-1 text-xs text-[#9CB6BE]">{account.note}</div>
                    <div className="mt-1 text-xs text-[#7E9AA3]">{account.username}</div>
                  </div>
                  <ArrowRight size={16} className="text-[#8DE2D6]" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-8 shadow-2xl shadow-[#6C63FF]/10">
          <h3 className="font-display font-bold text-xl text-white mb-2">Get started</h3>
          <p className="text-[#9499B7] text-sm mb-6 font-body">Sign in with your username and password, or use one of the preloaded demo accounts for presentation mode.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-[#9499B7] mb-2 font-body uppercase tracking-wider">Username</label>
              <div className="relative">
                <UserRound size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7E84A8]" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alexjohnson"
                  className="w-full bg-[#252836] border border-[#2A2D3E] rounded-xl pl-11 pr-4 py-3 text-white placeholder-[#9499B7] focus:outline-none focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF]/50 transition-all font-body"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#9499B7] mb-2 font-body uppercase tracking-wider">Password</label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7E84A8]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[#252836] border border-[#2A2D3E] rounded-xl pl-11 pr-4 py-3 text-white placeholder-[#9499B7] focus:outline-none focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF]/50 transition-all font-body"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm font-body">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-display font-semibold text-white bg-gradient-to-r from-[#6C63FF] to-[#9B8FFF] hover:from-[#7C73FF] hover:to-[#AB9FFF] transition-all shadow-lg shadow-[#6C63FF]/30 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Checking account...
                </span>
              ) : "Start Learning with ARIA ->"}
            </button>
          </form>

          <p className="text-center text-xs text-[#9499B7] mt-4 font-body">
            Existing user? Enter the same username and password. New user? We will create the account automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
