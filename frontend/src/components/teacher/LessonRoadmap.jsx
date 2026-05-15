import React from "react";
import { CheckCircle2, Circle, Compass, Flag, HelpCircle, Target, TrendingUp } from "lucide-react";

function StepBadge({ status }) {
  if (status === "done") {
    return <CheckCircle2 size={18} className="text-emerald-400" />;
  }
  if (status === "current") {
    return <Target size={18} className="text-[#A59DFF]" />;
  }
  return <Circle size={18} className="text-[#6F7596]" />;
}

function buildStepStatus(stepTitle, currentStepTitle, completedSteps) {
  const isDone = completedSteps.includes(stepTitle);
  const isCurrent = stepTitle === currentStepTitle && !isDone;
  return isDone ? "done" : isCurrent ? "current" : "upcoming";
}

function FlowChart({ steps, currentStepTitle, completedSteps }) {
  if (!steps.length) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-4">
      <div className="mb-3 flex items-center gap-2 text-[#8E93B5]">
        <Compass size={16} />
        <div className="text-xs uppercase tracking-[0.18em]">Lesson flow</div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max items-center gap-3">
          {steps.map((step, index) => {
            const status = buildStepStatus(step.title, currentStepTitle, completedSteps);
            const accent =
              status === "done"
                ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-100"
                : status === "current"
                ? "border-[#6C63FF]/35 bg-[#6C63FF]/12 text-white shadow-[0_0_30px_rgba(108,99,255,0.16)]"
                : "border-white/10 bg-white/[0.03] text-[#C6CBE4]";

            return (
              <React.Fragment key={`${step.title}-${index}`}>
                <div className={`w-[210px] shrink-0 rounded-[1.4rem] border p-4 ${accent}`}>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[#8E93B5]">Step {index + 1}</div>
                    <StepBadge status={status} />
                  </div>
                  <div className="font-display text-base font-semibold leading-tight">{step.title}</div>
                  <p className="mt-2 text-sm leading-6 text-inherit/80">{step.goal}</p>
                </div>

                {index < steps.length - 1 && (
                  <div className="flex shrink-0 items-center justify-center">
                    <div className="relative h-[2px] w-12 rounded-full bg-gradient-to-r from-[#6C63FF]/20 via-[#8E93B5] to-[#66E3B3]/20">
                      <div className="absolute right-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-r border-t border-[#A59DFF]" />
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ProgressGraph({ steps, currentStepTitle, completedSteps, progressPercent }) {
  if (!steps.length) {
    return null;
  }

  const width = 460;
  const height = 140;
  const points = steps.map((step, index) => {
    const status = buildStepStatus(step.title, currentStepTitle, completedSteps);
    const x = 24 + (index * (width - 48)) / Math.max(steps.length - 1, 1);
    const y =
      status === "done"
        ? 42
        : status === "current"
        ? 66
        : 98;
    return { ...step, status, x, y };
  });

  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[#8E93B5]">
          <TrendingUp size={16} />
          <div className="text-xs uppercase tracking-[0.18em]">Lesson graph</div>
        </div>
        <div className="text-sm font-semibold text-[#66E3B3]">{progressPercent}% on track</div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full">
        <defs>
          <linearGradient id="lessonGraphLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6C63FF" />
            <stop offset="50%" stopColor="#A59DFF" />
            <stop offset="100%" stopColor="#66E3B3" />
          </linearGradient>
        </defs>

        {[32, 64, 96].map((yLine) => (
          <line key={yLine} x1="18" y1={yLine} x2={width - 18} y2={yLine} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 6" />
        ))}

        <path d={path} fill="none" stroke="url(#lessonGraphLine)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((point, index) => (
          <g key={`${point.title}-${index}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r="7"
              fill={point.status === "done" ? "#34D399" : point.status === "current" ? "#A59DFF" : "#6F7596"}
              stroke={point.status === "current" ? "white" : "transparent"}
              strokeWidth="2"
            />
            <text x={point.x} y={126} textAnchor="middle" fill="#969DBD" fontSize="10" letterSpacing="0.08em">
              {`S${index + 1}`}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function LessonRoadmap({ lessonState }) {
  const lessonPlan = lessonState?.lesson_plan || [];
  const completedSteps = lessonState?.completed_steps || [];
  const currentStepTitle = lessonState?.current_step_title || lessonState?.current_subtopic || "Starting lesson";
  const currentGoal = lessonState?.current_step_goal || "Explain the current idea clearly.";
  const nextStepTitle = lessonState?.next_step_title || "Wrap-up and recap";
  const progressPercent = lessonState?.progress_percent || 0;
  const currentStepNumber = lessonState?.current_step_number || 1;
  const totalSteps = lessonState?.total_steps || Math.max(lessonPlan.length, 1);
  const doubts = lessonState?.previous_doubts || [];

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#6C63FF]/20 text-[#A59DFF]">
          <Compass size={18} />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-white">Step-by-step lesson roadmap</h3>
          <p className="text-sm text-[#9499B7]">The student can now see the lesson path as a flow, the active step, and how the explanation is moving.</p>
        </div>
      </div>

      <div className="mb-5 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-white/10 bg-[linear-gradient(135deg,rgba(20,60,49,0.72),rgba(11,15,24,0.92))] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-[#8E93B5]">Current step</div>
              <div className="font-display text-xl font-bold text-white">
                Step {currentStepNumber} of {totalSteps}
              </div>
            </div>
            <div className="min-w-[90px] text-right">
              <div className="text-xs uppercase tracking-[0.18em] text-[#8E93B5]">Progress</div>
              <div className="font-display text-lg font-bold text-[#66E3B3]">{progressPercent}%</div>
            </div>
          </div>
          <div className="mb-3 h-2 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6C63FF] via-[#9B8FFF] to-[#66E3B3] transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="font-display text-lg font-semibold text-white">{currentStepTitle}</div>
          <p className="mt-2 text-sm leading-6 text-[#D5D9EF]">{currentGoal}</p>
        </div>

        <ProgressGraph
          steps={lessonPlan}
          currentStepTitle={currentStepTitle}
          completedSteps={completedSteps}
          progressPercent={progressPercent}
        />
      </div>

      <div className="mb-4">
        <FlowChart steps={lessonPlan} currentStepTitle={currentStepTitle} completedSteps={completedSteps} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-3">
          {lessonPlan.map((step, index) => {
            const status = buildStepStatus(step.title, currentStepTitle, completedSteps);

            return (
              <div
                key={`${step.title}-${index}`}
                className={`rounded-2xl border px-4 py-3 ${
                  status === "done"
                    ? "border-emerald-400/20 bg-emerald-400/10"
                    : status === "current"
                    ? "border-[#6C63FF]/30 bg-[#6C63FF]/10"
                    : "border-white/10 bg-[#0C0F18]"
                }`}
              >
                <div className="mb-2 flex items-center gap-3">
                  <StepBadge status={status} />
                  <div className="text-xs uppercase tracking-[0.18em] text-[#8E93B5]">Step {index + 1}</div>
                </div>
                <div className="font-display text-base font-semibold text-white">{step.title}</div>
                <p className="mt-1 text-sm leading-6 text-[#AEB4D0]">{step.goal}</p>
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-4">
            <div className="mb-2 flex items-center gap-2 text-[#FFD280]">
              <Flag size={16} />
              <div className="text-xs uppercase tracking-[0.18em]">Next step</div>
            </div>
            <div className="font-display text-base font-semibold text-white">{nextStepTitle}</div>
            <p className="mt-2 text-sm leading-6 text-[#9499B7]">
              ARIA should bridge naturally into this after finishing the current explanation.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-4">
            <div className="mb-2 flex items-center gap-2 text-[#66E3B3]">
              <HelpCircle size={16} />
              <div className="text-xs uppercase tracking-[0.18em]">Recent doubts</div>
            </div>
            {doubts.length > 0 ? (
              <div className="space-y-2">
                {doubts.slice(-3).map((doubt, index) => (
                  <div key={`${doubt}-${index}`} className="rounded-xl bg-white/[0.03] px-3 py-2 text-sm text-[#D9DDF2]">
                    {doubt}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-6 text-[#9499B7]">No doubts yet. The roadmap will reflect them as the student asks questions.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
