import React from "react";
import { MessageSquareText, PauseCircle, PlayCircle, Send, Sparkles } from "lucide-react";
import TeachingModeSelector from "./TeachingModeSelector";

export default function VoiceControls({
  autoContinue,
  composerText,
  connectionStatus,
  isPaused,
  isSpeaking,
  modeDisabled,
  onComposerChange,
  onModeChange,
  onResumeTeaching,
  onStartVoice,
  onStopSpeaking,
  onSubmitTypedMessage,
  onToggleAutoContinue,
  teachingMode,
  voiceEnabled,
}) {
  return (
    <div className="space-y-5 rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">Lesson Controls</h3>
          <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.18em] text-[#B6BAD6]">
            {connectionStatus}
          </span>
        </div>
        <p className="text-sm text-[#9499B7]">
          Ask doubts using text while ARIA keeps teaching step by step and reads replies aloud.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#090B11] p-4">
        <TeachingModeSelector
          value={teachingMode}
          onChange={onModeChange}
          disabled={modeDisabled}
          variant="grid"
        />
        <p className="mt-3 text-xs leading-6 text-[#9499B7]">
          Change the teaching style live. ARIA will adapt the next explanation to match this mode.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#090B11] p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6C63FF]/15 text-[#A59DFF]">
            <MessageSquareText size={20} />
          </div>
          <div>
            <div className="font-display text-base font-semibold text-white">Text doubts only</div>
            <p className="mt-1 text-sm leading-6 text-[#9DA3C3]">
              Type your question below. ARIA will pause the lesson, answer your doubt, and then continue from the lesson context.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={onStartVoice}
          disabled={voiceEnabled || connectionStatus !== "connected"}
          className="flex items-center justify-center gap-2 rounded-2xl border border-[#55C6BE]/25 bg-[#55C6BE]/10 px-4 py-4 font-display text-white transition-colors hover:bg-[#55C6BE]/16 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <PlayCircle size={18} />
          {voiceEnabled ? "Voice ready" : "Start voice"}
        </button>

        <button
          type="button"
          onClick={onStopSpeaking}
          disabled={!voiceEnabled}
          className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 font-display text-white transition-colors hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <PauseCircle size={18} />
          Pause teacher
        </button>

        <button
          type="button"
          onClick={onResumeTeaching}
          disabled={!voiceEnabled || !isPaused || connectionStatus !== "connected"}
          className="flex items-center justify-center gap-2 rounded-2xl border border-[#55C6BE]/25 bg-[#55C6BE]/10 px-4 py-4 font-display text-white transition-colors hover:bg-[#55C6BE]/16 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <PlayCircle size={18} />
          {isSpeaking ? "Teaching..." : "Resume lesson"}
        </button>
      </div>

      <p className="text-xs leading-6 text-[#9DA3C3]">
        Voice stays silent until you press `Start voice`. Pause stops the current audio immediately, and resume continues from the current step.
      </p>

      <label className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[linear-gradient(135deg,rgba(108,99,255,0.10),rgba(255,255,255,0.03))] px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6C63FF]/20 text-[#A59DFF]">
            <Sparkles size={16} />
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm font-semibold text-white">Continuous teaching mode</div>
            <div className="text-xs text-[#9499B7]">ARIA keeps teaching step by step after each explanation.</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleAutoContinue}
          aria-pressed={autoContinue}
          aria-label={`Continuous teaching mode ${autoContinue ? "on" : "off"}`}
          className={`group relative inline-flex h-12 w-[88px] shrink-0 items-center rounded-full border px-1 transition-all duration-200 ${
            autoContinue
              ? "border-[#7C74FF]/70 bg-[#6C63FF]/25 shadow-[0_0_24px_-8px_rgba(108,99,255,0.9)]"
              : "border-white/10 bg-white/[0.05]"
          }`}
        >
          <span
            className={`pointer-events-none absolute text-[10px] font-semibold uppercase tracking-[0.18em] transition-all ${
              autoContinue ? "left-3 text-white/90" : "left-[38px] text-[#9CA2C5]"
            }`}
          >
            {autoContinue ? "On" : "Off"}
          </span>
          <span
            className={`pointer-events-none inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#151826] shadow-[0_10px_30px_-12px_rgba(255,255,255,0.9)] transition-transform duration-200 ${
              autoContinue ? "translate-x-9" : "translate-x-0"
            }`}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${autoContinue ? "bg-[#6C63FF]" : "bg-[#9CA2C5]"}`} />
          </span>
        </button>
      </label>

      <div className="rounded-2xl border border-white/10 bg-[#090B11] p-4">
        <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#9499B7]">Ask a doubt</div>
        <div className="flex gap-3">
          <input
            value={composerText}
            onChange={(event) => onComposerChange(event.target.value)}
            placeholder="Ask ARIA anything about the lesson..."
            className="flex-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none placeholder:text-[#73789A] focus:border-[#6C63FF]"
          />
          <button
            type="button"
            onClick={onSubmitTypedMessage}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6C63FF] text-white transition-transform hover:scale-105"
          >
            <Send size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
