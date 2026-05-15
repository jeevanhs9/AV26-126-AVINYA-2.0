import React, { useEffect, useState } from "react";
import { X, Brain, CheckCircle2, Circle } from "lucide-react";

const MOCK_QUESTIONS = [
  {
    id: "q1",
    prompt: "Which best describes the goal of this lesson UI?",
    options: [
      "Ship backend APIs first",
      "Present a calm, readable tutoring conversation",
      "Replace the database with files",
      "Remove accessibility",
    ],
    correctIndex: 1,
  },
  {
    id: "q2",
    prompt: "Voice input in the composer is meant to:",
    options: [
      "Auto-submit without review",
      "Help you draft text you can edit",
      "Record the tutor only",
      "Disable the keyboard",
    ],
    correctIndex: 1,
  },
];

/**
 * Quiz as a modal sheet — UI only, no API.
 */
export default function QuizPopup({ open, onClose, topicLabel }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    if (open) {
      setStep(0);
      setPicked(null);
    }
  }, [open]);

  if (!open) return null;

  const q = MOCK_QUESTIONS[step];
  const isLast = step >= MOCK_QUESTIONS.length - 1;

  const handlePick = (idx) => setPicked(idx);

  const handleNext = () => {
    if (picked === null) return;
    if (isLast) {
      onClose();
      setStep(0);
      setPicked(null);
      return;
    }
    setStep((s) => s + 1);
    setPicked(null);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-popup-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        aria-label="Close quiz overlay"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-ink-soft shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-ink-muted/80 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-aria/20 text-aria-glow">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <h2 id="quiz-popup-title" className="font-display text-lg font-bold text-white">
                Quick check
              </h2>
              <p className="text-xs text-[#9499B7]">
                Topic: <span className="text-white/90">{topicLabel}</span> · UI preview
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[#9499B7] transition-colors hover:bg-ink-muted hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          <p className="mb-4 font-body text-sm font-medium leading-relaxed text-white sm:text-base">
            {q.prompt}
          </p>
          <ul className="space-y-2">
            {q.options.map((opt, idx) => {
              const selected = picked === idx;
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => handlePick(idx)}
                    className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                      selected
                        ? "border-aria/50 bg-aria/15 text-white"
                        : "border-ink-muted/80 bg-ink-muted/40 text-[#E8E9F0] hover:border-aria/25"
                    }`}
                  >
                    <span className="mt-0.5 shrink-0 text-aria-glow">
                      {selected ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Circle className="h-5 w-5 opacity-50" />
                      )}
                    </span>
                    <span>{opt}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-ink-muted/80 bg-ink-muted/40 px-5 py-4 sm:px-6">
          <span className="text-xs text-[#9499B7]">
            Question {step + 1} of {MOCK_QUESTIONS.length}
          </span>
          <button
            type="button"
            disabled={picked === null}
            onClick={handleNext}
            className="rounded-xl bg-gradient-to-r from-aria to-[#9B8FFF] px-5 py-2.5 font-display text-sm font-semibold text-white shadow-lg shadow-aria/25 transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLast ? "Done" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
