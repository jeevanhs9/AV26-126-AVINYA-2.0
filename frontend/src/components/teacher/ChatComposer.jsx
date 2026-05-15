import React from "react";
import { Send, Mic, MicOff } from "lucide-react";

export default function ChatComposer({
  value,
  onChange,
  onSend,
  onVoiceToggle,
  isListening,
  disabled,
  placeholder,
}) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="border-t border-ink-muted/80 bg-ink-soft/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-4xl flex-col gap-2 px-3 py-3 sm:px-6 sm:py-4">
        <div className="flex items-end gap-2 sm:gap-3">
          <label className="sr-only" htmlFor="teacher-chat-input">
            Message to tutor
          </label>
          <div className="relative min-h-[48px] flex-1 rounded-2xl border border-ink-muted/80 bg-ink-muted/50 transition-colors focus-within:border-aria/50 focus-within:ring-1 focus-within:ring-aria/30">
            <textarea
              id="teacher-chat-input"
              rows={1}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              placeholder={placeholder}
              className="max-h-32 min-h-[48px] w-full resize-none rounded-2xl bg-transparent px-4 py-3 font-body text-sm text-white placeholder:text-[#9499B7] focus:outline-none sm:text-[15px]"
            />
          </div>

          <button
            type="button"
            onClick={onVoiceToggle}
            title={isListening ? "Stop listening" : "Voice input"}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all sm:h-12 sm:w-12 ${
              isListening
                ? "border-red-400/50 bg-red-500 text-white shadow-lg shadow-red-500/30"
                : "border-ink-muted/80 bg-ink-muted/60 text-[#9499B7] hover:border-aria/30 hover:text-white"
            }`}
          >
            {isListening ? <MicOff className="h-[18px] w-[18px]" /> : <Mic className="h-[18px] w-[18px]" />}
          </button>

          <button
            type="button"
            onClick={onSend}
            disabled={disabled || !value.trim()}
            title="Send message"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-aria to-[#9B8FFF] text-white shadow-lg shadow-aria/25 transition-all hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 sm:h-12 sm:w-12"
          >
            <Send className="h-[18px] w-[18px]" />
          </button>
        </div>
        <p className="text-center text-[11px] text-[#9499B7] sm:text-xs">
          Enter to send · Shift+Enter new line · Voice fills the box — edit before sending
        </p>
      </div>
    </div>
  );
}
