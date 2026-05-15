import React from "react";
import { Menu, Sparkles, Brain, PanelRightClose, PanelRightOpen } from "lucide-react";

export default function TeacherChatHeader({
  topic,
  modeLabel,
  onOpenQuiz,
  onMenu,
  modePanelOpen,
  onToggleModePanel,
}) {
  return (
    <header className="sticky top-0 z-20 flex flex-shrink-0 items-center justify-between gap-3 border-b border-ink-muted/80 bg-ink-soft/90 px-3 py-3 backdrop-blur-xl sm:px-6 sm:py-4">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink-muted/80 bg-ink-muted/50 text-[#9499B7] hover:text-white lg:hidden"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-aria to-purple-400 shadow-lg shadow-aria/20 sm:h-11 sm:w-11">
          <Sparkles className="h-[18px] w-[18px] text-white sm:h-5 sm:w-5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate font-display text-base font-bold text-white sm:text-lg">{topic}</h1>
          <p className="truncate text-[11px] text-[#9499B7] sm:text-xs">
            <span className="capitalize text-aria-glow">{modeLabel}</span>
            <span className="text-[#9499B7]"> · </span>
            Live lesson (UI preview)
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onToggleModePanel}
          className="hidden items-center gap-2 rounded-xl border border-ink-muted/80 bg-ink-muted/40 px-3 py-2 text-xs font-medium text-[#9499B7] transition-colors hover:text-white lg:flex xl:hidden"
          aria-expanded={modePanelOpen}
        >
          {modePanelOpen ? (
            <>
              <PanelRightClose className="h-4 w-4" /> Hide modes
            </>
          ) : (
            <>
              <PanelRightOpen className="h-4 w-4" /> Modes
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onOpenQuiz}
          className="flex items-center gap-2 rounded-xl border border-ink-muted/80 bg-ink-muted/50 px-3 py-2 text-xs font-medium text-[#9499B7] transition-all hover:border-aria/30 hover:text-aria-glow sm:px-4 sm:text-sm"
        >
          <Brain className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
          <span className="hidden sm:inline">Quiz</span>
        </button>
      </div>
    </header>
  );
}
