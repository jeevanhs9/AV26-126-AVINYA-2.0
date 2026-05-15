import React from "react";
import { MessageCircleMore } from "lucide-react";

export default function LiveTranscript({ items, partialTranscript }) {
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#6C63FF]/20 text-[#A59DFF]">
          <MessageCircleMore size={18} />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-white">Live Transcript</h3>
          <p className="text-sm text-[#9499B7]">Teacher and student voice turns appear here in real time.</p>
        </div>
      </div>

      <div className="flex-1 min-w-0 space-y-3 overflow-x-hidden overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.id}
            className={`min-w-0 rounded-2xl border px-4 py-3 ${
              item.speaker === "teacher"
                ? "border-[#6C63FF]/20 bg-[#6C63FF]/10 text-white"
                : "border-white/10 bg-white/[0.03] text-[#DEE1F3]"
            }`}
          >
            <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-[#9499B7]">
              <span>{item.speaker === "teacher" ? "ARIA" : "Student"}</span>
              <span>{item.isFinal ? "Final" : "Streaming"}</span>
            </div>
            <p className="break-words leading-7">{item.text || "..."}</p>
          </div>
        ))}

        {partialTranscript && (
          <div className="min-w-0 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-[#D7FFEE]">
            <div className="mb-1 text-xs uppercase tracking-[0.18em] text-emerald-200/80">Listening now</div>
            <p className="break-words leading-7">{partialTranscript}</p>
          </div>
        )}
      </div>
    </div>
  );
}
