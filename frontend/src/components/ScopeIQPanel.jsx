import React from "react";
import {
  ArrowDownLeft,
  GitCompare,
  ShieldCheck,
  X,
} from "lucide-react";

const impactStyles = {
  added: "bg-[#d8faea]",
  excluded: "bg-[#fff1f3]",
  questions: "bg-[#fff8e1]",
  skipped: "bg-[#f3f6fc]",
};

function ImpactList({ title, items, tone }) {
  if (!items.length) return null;

  return (
    <div className={`space-y-1 border-2 border-[#0b132b] p-3 ${impactStyles[tone]}`}>
      <h5 className="text-sm font-black">{title}</h5>
      <ul className="list-disc space-y-1 pl-5 text-sm font-semibold leading-5">
        {items.map((item, index) => <li key={index}>{item}</li>)}
      </ul>
    </div>
  );
}

function OptionColumn({ option, onPrefillReply }) {
  const { resolved_count: confirmed, total_count: total } = option.readiness_after;
  const hasChanges = option.added.length || option.excluded.length ||
    option.followups_unlocked.length || option.followups_removed.length;

  return (
    <div className="flex flex-col justify-between gap-5 border-2 border-[#0b132b] bg-white p-4 text-[#0b132b] shadow-brutal-brand">
      <div className="space-y-3">
        <div className="border-b-2 border-[#0b132b] pb-3">
          <h4 className="text-xl font-black leading-tight">{option.label}</h4>
          <p className="mt-2 text-sm leading-6 text-[#475569]">{option.short_summary}</p>
        </div>

        <ImpactList title="Add to the brief" items={option.added} tone="added" />
        <ImpactList title="Leave out of the brief" items={option.excluded} tone="excluded" />
        <ImpactList title="New questions to ask" items={option.followups_unlocked} tone="questions" />
        <ImpactList title="Questions you can skip" items={option.followups_removed} tone="skipped" />
        {!hasChanges && <p className="text-sm text-[#475569]">No changes to the checklist or follow-up questions.</p>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#0b132b] pt-3">
        {total > 0 && (
          <p className="text-sm text-[#475569]">
            <strong className="font-black text-[#0b132b]">{confirmed} of {total}</strong> brief details would be confirmed
          </p>
        )}
        {onPrefillReply && (
          <button
            type="button"
            onClick={() => onPrefillReply(option)}
            className="inline-flex items-center gap-1.5 border-2 border-[#0b132b] bg-[#2448e8] px-3 py-2 text-sm font-bold text-white shadow-brutal-sm brutal-press hover:bg-[#1935b8]"
          >
            <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
            Use as draft reply
          </button>
        )}
      </div>
    </div>
  );
}

export default function ScopeIQPanel({
  preview,
  questionOptions,
  selectedOptA,
  selectedOptB,
  onChangeCompare,
  onClose,
  onPrefillReply,
}) {
  if (!preview) return null;

  return (
    <section
      aria-label="ScopeIQ what-if decision preview"
      className="space-y-4 border-4 border-[#0b132b] bg-[#0b132b] p-5 text-white shadow-brutal-brand-lg page-enter"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-black uppercase tracking-[0.14em] text-[#2ee59d]">
            <GitCompare className="h-4 w-4" aria-hidden="true" />
            <span>Compare possible answers</span>
          </div>
          <h3 className="text-lg font-black uppercase tracking-tight text-white">
            {preview.question_text}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 border-2 border-white bg-[#111b36] px-3 py-1.5 font-mono text-[11px] font-black uppercase text-white hover:bg-[#2ee59d] hover:text-[#0b132b]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Close preview</span>
        </button>
      </div>

      {questionOptions && questionOptions.length > 2 && (
        <div className="flex flex-wrap items-center gap-3 border-2 border-[#2ee59d] bg-[#111b36] px-3.5 py-2.5 text-xs">
          <span className="font-mono font-black uppercase text-[#2ee59d]">
            Compare:
          </span>
          <label className="flex items-center gap-1.5">
            <span className="font-mono text-[#94a3b8]">Left:</span>
            <select
              value={selectedOptA || preview.option_a.option_id}
              onChange={(e) =>
                onChangeCompare(
                  preview.question_id,
                  e.target.value,
                  selectedOptB || preview.option_b.option_id
                )
              }
              className="border-2 border-[#0b132b] bg-white px-2.5 py-1 text-xs font-bold text-[#0b132b]"
            >
              {questionOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-1.5">
            <span className="font-mono text-[#94a3b8]">Right:</span>
            <select
              value={selectedOptB || preview.option_b.option_id}
              onChange={(e) =>
                onChangeCompare(
                  preview.question_id,
                  selectedOptA || preview.option_a.option_id,
                  e.target.value
                )
              }
              className="border-2 border-[#0b132b] bg-white px-2.5 py-1 text-xs font-bold text-[#0b132b]"
            >
              {questionOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <OptionColumn option={preview.option_a} onPrefillReply={onPrefillReply} />
        <OptionColumn option={preview.option_b} onPrefillReply={onPrefillReply} />
      </div>

      <div className="flex items-center justify-center gap-2 border-2 border-[#2ee59d] bg-[#111b36] px-4 py-2.5 font-mono text-[11px] font-bold uppercase text-[#2ee59d]">
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Your brief updates when you apply a reply in ClarityLoop.
        </span>
      </div>
    </section>
  );
}
