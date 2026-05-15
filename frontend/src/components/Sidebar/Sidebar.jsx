import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useStudent } from "../../context/StudentContext";
import {
  LayoutDashboard, BookOpen, Brain, BarChart3,
  LogOut, Sparkles, Zap
} from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/teach", icon: BookOpen, label: "AI Teacher" },
  { to: "/quiz", icon: Brain, label: "Quiz" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
];

export default function Sidebar() {
  const { student, logout } = useStudent();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 z-50 flex flex-col border-r border-[#274853] bg-[linear-gradient(180deg,rgba(8,24,31,0.96),rgba(12,33,41,0.94),rgba(8,24,31,0.98))] backdrop-blur-xl">
      {/* Logo */}
      <div className="border-b border-[#274853] p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#55C6BE,#1E8E8A,#F2C14E)] shadow-[0_12px_24px_-12px_rgba(85,198,190,0.9)]">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-white">ARIA</h1>
            <p className="text-xs text-[#A9C0C8]">AI Teacher</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? "border border-[#55C6BE]/30 bg-[#55C6BE]/14 text-[#98ECE0]"
                  : "text-[#9CB6BE] hover:bg-[#15323B] hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            <span className="font-body font-medium text-sm">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Student info */}
      <div className="border-t border-[#274853] p-4">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[linear-gradient(135deg,#F2C14E,#E87A5D)] text-sm font-bold text-white font-display">
            {student?.name?.[0]?.toUpperCase() || "S"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate font-display">{student?.name}</p>
            <div className="flex items-center gap-1">
              <Zap size={10} className="text-[#F2C14E]" />
              <p className="text-xs text-[#9CB6BE] capitalize">
                {student?.preferences?.teaching_mode || "beginner"} mode
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-[#9CB6BE] transition-all hover:bg-red-400/10 hover:text-red-300"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
