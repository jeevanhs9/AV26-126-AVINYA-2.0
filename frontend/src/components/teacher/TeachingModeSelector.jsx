import React from "react";
import { TEACHING_MODES } from "./constants";

export default function TeachingModeSelector({ value, onChange, disabled, variant = "grid" }) {
  if (variant === "scroll") {
    return (
      <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9499B7]">
          Teaching style
        </p>
        <div
          className="-mx-1 flex gap-2 overflow-x-auto pb-1 pt-0.5"
          role="radiogroup"
          aria-label="Teaching mode"
        >
          {TEACHING_MODES.map((m) => {
            const active = value === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled}
                onClick={() => onChange(m.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition-all disabled:opacity-50 ${
                  active
                    ? "border-aria/50 bg-aria/20 text-white shadow-md shadow-aria/20"
                    : "border-ink-muted/80 bg-ink-muted/40 text-[#9499B7] hover:border-aria/25 hover:text-white"
                }`}
              >
                <span className="text-base leading-none">{m.icon}</span>
                {m.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9499B7]">
        Teaching style
      </p>
      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2 xl:gap-2.5"
        role="radiogroup"
        aria-label="Teaching mode"
      >
        {TEACHING_MODES.map((m) => {
          const active = value === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onChange(m.id)}
              className={`rounded-xl border px-2.5 py-2.5 text-left transition-all disabled:opacity-50 ${
                active
                  ? "border-aria/50 bg-aria/15 shadow-[0_0_20px_-4px_rgba(108,99,255,0.45)]"
                  : "border-ink-muted/80 bg-ink-muted/30 hover:border-aria/25 hover:bg-ink-muted/60"
              }`}
            >
              <span className="mb-1 block text-lg leading-none">{m.icon}</span>
              <span className="font-display text-xs font-semibold text-white">{m.label}</span>
              <span className="mt-0.5 block line-clamp-2 text-[10px] leading-snug text-[#9499B7]">
                {m.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
