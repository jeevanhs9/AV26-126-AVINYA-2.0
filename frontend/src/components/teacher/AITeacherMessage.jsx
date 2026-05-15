import React from "react";
import { Sparkles, BookOpen } from "lucide-react";

/**
 * Human-like tutor presentation: identity strip, soft card, readable prose blocks.
 */
export default function AITeacherMessage({ content, headline }) {
  const blocks = (content || "")
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="message-bubble flex justify-start gap-3 sm:gap-4">
      <div
        className="relative mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-aria to-purple-400 shadow-lg shadow-aria/30 ring-2 ring-white/5"
        aria-hidden
      >
        <Sparkles className="h-5 w-5 text-white" />
        <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-md bg-emerald-success text-[10px] font-bold text-ink">
          ●
        </span>
      </div>

      <div className="min-w-0 max-w-[min(100%,42rem)] flex-1">
        <header className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-display text-sm font-bold text-white">ARIA</span>
          <span className="rounded-md bg-ink-muted/80 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-aria-glow">
            Tutor
          </span>
          <span className="text-xs text-[#9499B7]">just now</span>
        </header>

        <div className="overflow-hidden rounded-2xl rounded-tl-md border border-white/[0.06] bg-gradient-to-br from-ink-muted/90 to-ink-soft/80 shadow-xl shadow-black/20 backdrop-blur-md">
          {headline && (
            <div className="flex items-center gap-2 border-b border-white/[0.06] bg-aria/5 px-4 py-2.5">
              <BookOpen className="h-3.5 w-3.5 text-aria-glow" />
              <span className="font-display text-xs font-semibold text-aria-glow">{headline}</span>
            </div>
          )}

          <div className="space-y-3 px-4 py-4 font-body text-sm leading-relaxed text-[#E8E9F0] sm:px-5 sm:py-5 sm:text-[15px] sm:leading-7">
            {blocks.map((para, i) => (
              <p key={i} className="whitespace-pre-wrap first:mt-0">
                {para}
              </p>
            ))}
          </div>

          <footer className="flex items-center justify-between border-t border-white/[0.06] bg-black/20 px-4 py-2 text-[10px] text-[#9499B7] sm:px-5">
            <span>Interrupt anytime — I will pause and answer.</span>
            <span className="hidden sm:inline">Shift+Enter for a new line</span>
          </footer>
        </div>
      </div>
    </article>
  );
}
