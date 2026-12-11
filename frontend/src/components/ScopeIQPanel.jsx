import React from "react";
import {
  ArrowDownLeft,
  GitCompare,
  HelpCircle,
  Minus,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";

function OptionColumn({ option, onPrefillReply }) {
  return (
    <div className="flex flex-col justify-between space-y-4 border-2 border-[#0b132b] bg-white p-4 text-[#0b132b] shadow-brutal-brand">
      <div className="space-y-3.5">
        <div className="border-b-2 border-[#0b132b] pb-3">
          <h4 className="font-mono text-sm font-black uppercase tracking-tight text-[#0b132b]">
            {option.label}
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#475569]">
            {option.short_summary}
          </p>
        </div>

        {/* Added deliverables */}
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] font-black uppercase tracking-[0.12em] text-[#0b132b]">
            + DELIVERABLES ADDED
          </p>
          {option.added.length === 0 ? (
            <p className="text-xs italic text-[#475569]">
              No new deliverables added.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {option.added.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-2 text-xs font-bold text-[#0b132b]"
                >
                  <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Excluded items */}
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] font-black uppercase tracking-[0.12em] text-[#ff3b5c]">
            - EXCLUDED FROM SCOPE
          </p>
          {option.excluded.length === 0 ? (
            <p className="text-xs italic text-[#475569]">
              None explicitly excluded.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {option.excluded.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 border-2 border-[#0b132b] bg-[#fff1f3] px-2.5 py-2 text-xs font-bold text-[#ff3b5c]"
                >
                  <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Unlocked follow-ups */}
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] font-black uppercase tracking-[0.12em] text-[#925f0d]">
            ? FOLLOW-UP QUESTIONS UNLOCKED
          </p>
          {option.followups_unlocked.length === 0 ? (
            <p className="text-xs italic text-[#475569]">
              No new follow-up questions.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {option.followups_unlocked.map((q, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 border-2 border-[#0b132b] bg-[#fff8e1] px-2.5 py-2 text-xs font-semibold text-[#925f0d]"
                >
                  <HelpCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {option.followups_removed.length > 0 && (
          <div className="border-2 border-dashed border-[#0b132b] bg-[#f3f6fc] px-2.5 py-2 text-[11px] text-[#475569]">
            <span className="font-mono font-black uppercase text-[#0b132b]">
              Skipped automatically:{" "}
            </span>
            {option.followups_removed.join("; ")}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#0b132b] pt-3">
        <span className="font-mono text-[11px] font-black uppercase text-[#475569]">
          Projected: {option.readiness_after.resolved_count}/
          {option.readiness_after.total_count}
        </span>
        {onPrefillReply && (
          <button
            type="button"
            onClick={() => onPrefillReply(option)}
            className="inline-flex items-center gap-1 border-2 border-[#0b132b] bg-[#2448e8] px-2.5 py-1.5 font-mono text-[10px] font-black uppercase text-white shadow-brutal-sm brutal-press hover:bg-[#1935b8]"
          >
            <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Use as draft reply</span>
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
            <span>ScopeIQ · explore, don’t commit</span>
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
          Preview only. Brief stays unchanged until a real client answer is
          recorded.
        </span>
      </div>
    </section>
  );
}
