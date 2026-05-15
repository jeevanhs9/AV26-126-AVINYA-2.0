import React from "react";
import { AlertTriangle, BookOpenText, ChevronRight, Layers3, Lightbulb } from "lucide-react";

function KnowledgeBlock({ label, value, accent }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-4">
      <div className={`mb-2 text-xs uppercase tracking-[0.18em] ${accent}`}>{label}</div>
      <p className="text-sm leading-6 text-[#D5D9EF]">{value || "Not available yet."}</p>
    </div>
  );
}

export default function SubjectKnowledgePanel({ knowledge }) {
  if (!knowledge || Object.keys(knowledge).length === 0) {
    return null;
  }

  const ladder = knowledge.detail_ladder || {};
  const ideas = knowledge.core_ideas || [];
  const examples = knowledge.beginner_examples || [];
  const misconceptions = knowledge.common_misconceptions || [];

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#6C63FF]/20 text-[#A59DFF]">
          <BookOpenText size={18} />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-white">Subject knowledge ladder</h3>
          <p className="text-sm text-[#9499B7]">From basics to detail, this is the content ARIA should cover for this subject.</p>
        </div>
      </div>

      <div className="mb-4 rounded-2xl border border-white/10 bg-[#0C0F18] p-4">
        <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#8E93B5]">Overview</div>
        <p className="text-sm leading-6 text-[#E6E8F6]">{knowledge.overview}</p>
        <div className="mt-3 text-xs uppercase tracking-[0.18em] text-[#66E3B3]">Why it matters</div>
        <p className="mt-1 text-sm leading-6 text-[#C8F7E2]">{knowledge.why_it_matters}</p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <KnowledgeBlock label="Basic" value={ladder.basic} accent="text-[#66E3B3]" />
        <KnowledgeBlock label="Intermediate" value={ladder.intermediate} accent="text-[#A59DFF]" />
        <KnowledgeBlock label="Advanced" value={ladder.advanced} accent="text-[#FFD280]" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-4">
          <div className="mb-3 flex items-center gap-2 text-[#A59DFF]">
            <Layers3 size={16} />
            <div className="text-xs uppercase tracking-[0.18em]">Core ideas</div>
          </div>
          <div className="space-y-2">
            {ideas.map((idea) => (
              <div key={idea} className="flex items-start gap-2 text-sm text-[#D5D9EF]">
                <ChevronRight size={14} className="mt-1 shrink-0 text-[#7E84A8]" />
                <span>{idea}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-4">
          <div className="mb-3 flex items-center gap-2 text-[#66E3B3]">
            <Lightbulb size={16} />
            <div className="text-xs uppercase tracking-[0.18em]">Beginner examples</div>
          </div>
          <div className="space-y-2">
            {examples.map((example) => (
              <div key={example} className="flex items-start gap-2 text-sm text-[#D5D9EF]">
                <ChevronRight size={14} className="mt-1 shrink-0 text-[#7E84A8]" />
                <span>{example}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-4">
          <div className="mb-3 flex items-center gap-2 text-[#FFD280]">
            <AlertTriangle size={16} />
            <div className="text-xs uppercase tracking-[0.18em]">Common misconceptions</div>
          </div>
          <div className="space-y-2">
            {misconceptions.map((item) => (
              <div key={item} className="flex items-start gap-2 text-sm text-[#D5D9EF]">
                <ChevronRight size={14} className="mt-1 shrink-0 text-[#7E84A8]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
