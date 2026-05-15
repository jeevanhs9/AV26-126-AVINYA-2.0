import React from "react";
import { GraduationCap, Radio, Volume2 } from "lucide-react";

export default function TeacherAvatar({ isSpeaking, connectionStatus }) {
  const pulseScale = isSpeaking ? 1.08 : 1;

  return (
    <div className="relative flex flex-col items-center gap-4">
      <div className="teacher-avatar-shell relative flex h-56 w-56 items-center justify-center overflow-hidden rounded-[2.5rem] border border-white/10 shadow-[0_30px_100px_rgba(16,75,99,0.32)]">
        <div className="teacher-avatar-shell__grid" />
        <div className="teacher-avatar-shell__halo teacher-avatar-shell__halo--one" />
        <div className="teacher-avatar-shell__halo teacher-avatar-shell__halo--two" />
        <div
          className={`absolute inset-5 rounded-[1.5rem] border transition-all duration-300 ${
            isSpeaking ? "border-[#8DE2D6]/80" : "border-white/10"
          }`}
          style={{ transform: `scale(${pulseScale})` }}
        />
        <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_top,rgba(242,193,78,0.16),transparent_28%),radial-gradient(circle_at_bottom,rgba(85,198,190,0.16),transparent_36%)] opacity-90" />
        <div className="teacher-avatar-bot relative z-10">
          <div className="teacher-avatar-bot__cap">
            <GraduationCap size={18} className="text-[#17323B]" />
          </div>
          <div className="teacher-avatar-bot__head">
            <div className="teacher-avatar-bot__antenna" />
            <div className="teacher-avatar-bot__visor">
              <span className="teacher-avatar-bot__eye" />
              <span className="teacher-avatar-bot__eye" />
            </div>
            <div className="teacher-avatar-bot__mouth" />
          </div>
          <div className="teacher-avatar-bot__body">
            <div className="teacher-avatar-bot__badge">
              AI
            </div>
            <div className="teacher-avatar-bot__core">
              Teaching assistant
            </div>
          </div>
          <div className="teacher-avatar-bot__base" />
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-[#D4E4E8]">
        {isSpeaking ? <Volume2 size={16} className="text-[#F2C14E]" /> : <Radio size={16} className="text-[#66E3B3]" />}
        <span className="capitalize">
          {isSpeaking ? "ARIA is teaching" : connectionStatus}
        </span>
      </div>
    </div>
  );
}
