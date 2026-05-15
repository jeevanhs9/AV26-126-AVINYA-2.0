import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Brain,
  BarChart3,
  Sparkles,
  GraduationCap,
  LogOut,
  Search,
  PanelLeft,
} from "lucide-react";
import { useStudent } from "../../context/StudentContext";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/teach", label: "AI Teacher", icon: BookOpen, end: false },
  { to: "/quiz", label: "Quiz Lab", icon: Brain, end: false },
  { to: "/analytics", label: "Analytics", icon: BarChart3, end: false },
];

/**
 * Teaching workspace sidebar — layout only; routes match existing app.
 */
export default function TeacherNavSidebar({ onNavigate }) {
  const { student, logout } = useStudent();
  const navigate = useNavigate();
  const close = () => onNavigate?.();
  const firstName = student?.name?.split(" ")?.[0] || "Student";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-full flex-col bg-[#0A1419] text-white">
      <div className="border-b border-[#1B3139] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#55C6BE,#327DD8)] shadow-lg shadow-[#55C6BE]/20">
            <Sparkles className="h-5 w-5 text-white" aria-hidden />
          </div>
          <div>
            <p className="font-display text-sm font-bold tracking-tight text-white">ARIA</p>
            <p className="text-xs text-[#8FA7AF]">Teaching Workspace</p>
          </div>
          </div>
          <div className="rounded-xl border border-[#1E3942] bg-[#0F1E24] p-2 text-[#8FA7AF]">
            <PanelLeft className="h-4 w-4" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#1E3942] bg-[#111E24] px-3 py-2.5 text-sm text-[#90A8AF]">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Search lessons
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E8790]">
        Workspace
      </div>

      <nav className="space-y-1 p-3" aria-label="Main">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={close}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-[#17323B] text-[#DFF7F4] ring-1 ring-[#55C6BE]/25"
                  : "text-[#8FA7AF] hover:bg-[#13242B] hover:text-white"
              }`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" strokeWidth={1.75} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 pt-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E8790]">
        Session
      </div>

      <div className="flex-1 p-3">
        <div className="rounded-2xl border border-[#1E3942] bg-[#101E24] px-3 py-3 text-xs text-[#8FA7AF]">
          <div className="mb-2 flex items-center gap-2 font-display font-semibold text-white/90">
            <GraduationCap className="h-4 w-4 text-aria-glow" />
            Current learner
          </div>
          <p className="font-display text-sm text-white">{firstName}</p>
          <p className="mt-1 leading-6">Use the left workspace to switch between dashboard, live tutor, quizzes, and analytics.</p>
        </div>
      </div>

      <div className="border-t border-[#1B3139] p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl border border-[#1E3942] bg-[#101D23] px-3 py-3 text-sm text-[#A8BEC5] transition-all hover:bg-[#15262D] hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );
}
