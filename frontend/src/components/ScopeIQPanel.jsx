import React from "react";
import {
  GitCompare,
  Plus,
  Minus,
  HelpCircle,
  ShieldCheck,
  X,
  ArrowDownLeft,
} from "lucide-react";

function OptionColumn({ option, onPrefillReply }) {
  return (
    <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-[var(--line)] bg-white p-5">
      <div className="space-y-3.5">
        <div>
          <h4 className="text-sm font-semibold tracking-[-0.02em] text-[var(--ink)]">
            {option.label}
          </h4>
          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            {option.short_summary}
          </p>
        </div>

        {/* Added deliverables (+) */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--forest)]">
            Deliverables added
          </p>
          {option.added.length === 0 ? (
            <p className="text-xs italic text-[var(--muted)]">
              No new deliverables added.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {option.added.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 rounded-xl border border-[var(--sage-strong)] bg-[var(--sage)]/60 px-3 py-2 text-xs font-medium text-[var(--ink)]"
                >
                  <Plus
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--forest)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Excluded items (-) */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--rose)]">
            Excluded from scope
          </p>
          {option.excluded.length === 0 ? (
            <p className="text-xs italic text-[var(--muted)]">
              None explicitly excluded.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {option.excluded.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 rounded-xl border border-[#f0d0cd] bg-[var(--rose-soft)] px-3 py-2 text-xs font-medium text-[#6f2c29]"
                >
                  <Minus
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--rose)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Unlocked follow-ups (?) */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#a56d13]">
            Follow-up questions unlocked
          </p>
          {option.followups_unlocked.length === 0 ? (
            <p className="text-xs italic text-[var(--muted)]">
              No new follow-up questions.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {option.followups_unlocked.map((q, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 rounded-xl border border-[#f2dcae] bg-[var(--amber-soft)] px-3 py-2 text-xs font-medium text-[#7b500b]"
                >
                  <HelpCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a56d13]"
                    aria-hidden="true"
                  />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {option.followups_removed.length > 0 && (
          <div className="rounded-xl border border-[var(--line)] bg-[var(--cream)] px-3 py-2 text-[11px] text-[var(--muted)]">
            <span className="font-semibold text-[var(--ink)]">
              Skipped automatically:{" "}
            </span>
            {option.followups_removed.join("; ")}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
        <span className="text-[11px] font-semibold text-[var(--muted)]">
          Projected: {option.readiness_after.resolved_count}/
          {option.readiness_after.total_count} resolved
        </span>
        <button
          type="button"
          onClick={() => onPrefillReply(option)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--forest)] transition hover:bg-[var(--sage)]"
        >
          <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Use as draft reply</span>
        </button>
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
      className="rounded-[24px] border border-[var(--sage-strong)] bg-[#f0f6ef] p-5 sm:p-6 space-y-4 soft-shadow page-enter"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[var(--forest)]">
            <GitCompare className="h-4 w-4" aria-hidden="true" />
            <span>ScopeIQ · explore, don’t commit</span>
          </div>
          <h3 className="text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
            {preview.question_text}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Close preview (leave brief unchanged)</span>
        </button>
      </div>

      {questionOptions && questionOptions.length > 2 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-xs">
          <span className="font-semibold text-[var(--muted)]">Compare options:</span>
          <label className="flex min-w-0 max-w-full items-center gap-1.5">
            <span className="text-[var(--muted)]">Left:</span>
            <select
              value={selectedOptA || preview.option_a.option_id}
              onChange={(e) =>
                onChangeCompare(
                  preview.question_id,
                  e.target.value,
                  selectedOptB || preview.option_b.option_id
                )
              }
              className="min-w-0 rounded-lg border border-[var(--line)] bg-[var(--cream)] px-2.5 py-1 text-xs font-medium"
            >
              {questionOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-0 max-w-full items-center gap-1.5">
            <span className="text-[var(--muted)]">Right:</span>
            <select
              value={selectedOptB || preview.option_b.option_id}
              onChange={(e) =>
                onChangeCompare(
                  preview.question_id,
                  selectedOptA || preview.option_a.option_id,
                  e.target.value
                )
              }
              className="min-w-0 rounded-lg border border-[var(--line)] bg-[var(--cream)] px-2.5 py-1 text-xs font-medium"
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

      <div className="flex items-center justify-center gap-2 rounded-xl border border-[var(--sage-strong)] bg-white px-4 py-2.5 text-xs text-[var(--ink)]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--forest)]" aria-hidden="true" />
        <span>
          <strong>Preview only. This option is not added to the saved brief.</strong>{" "}
          Scope updates only after an actual client answer is recorded above.
        </span>
      </div>
    </section>
  );
}
