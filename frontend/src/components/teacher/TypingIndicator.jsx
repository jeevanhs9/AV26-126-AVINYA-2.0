import React from "react";
import { Sparkles } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <div className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-aria to-purple-400 opacity-80">
        <Sparkles className="h-5 w-5 text-white" />
      </div>
      <div className="flex gap-2 rounded-2xl rounded-tl-md border border-white/[0.06] bg-ink-muted/60 px-5 py-4">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  );
}
