import React from "react";
import { AlertTriangle, Check, ChevronDown, Flag, HelpCircle } from "lucide-react";

const STATUS_META = {
  confirmed: {
    label: "Confirmed",
    icon: Check,
    badgeClass: "bg-[var(--sage)] text-[var(--forest-dark)] border-[var(--sage-strong)]",
    iconBoxClass: "bg-[#e4f1e5] text-[var(--forest)]",
  },
  unclear: {
    label: "Unclear",
    icon: AlertTriangle,
    badgeClass: "bg-[var(--amber-soft)] text-[#925f0d] border-[#f2dcae]",
    iconBoxClass: "bg-[var(--amber-soft)] text-[#a56d13]",
  },
  missing: {
    label: "Missing",
    icon: HelpCircle,
    badgeClass: "bg-[var(--rose-soft)] text-[var(--rose)] border-[#f0c7c3]",
    iconBoxClass: "bg-[var(--rose-soft)] text-[var(--rose)]",
  },
};

const FLAG_LABELS = {
  vague_term: "Vague term",
  negation: "Negative constraint kept",
  contradiction: "Contradiction flagged",
  unverified_quote: "Quote unverified — downgraded",
  method_undecided: "Method undecided",
};

/**
 * Expandable requirement row used in both ReviewPage and BriefPage.
 */
export default function RequirementRow({ req, expanded, onToggle }) {
  const meta = STATUS_META[req.status] || STATUS_META.unclear;
  const Icon = meta.icon;

  return (
    <div
      className={`rounded-xl border transition ${
        expanded
          ? "border-[var(--forest)] bg-[#f7faf6]"
          : "border-[#e3e9e1] bg-white hover:border-[#afcbb1]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.iconBoxClass}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="break-words text-sm font-semibold text-[var(--ink)]">
            {req.statement}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[var(--muted)] transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {expanded && (
        <div className="space-y-2 border-t border-[var(--line)] px-3.5 py-3 text-xs">
          <div className="rounded-lg bg-[#f3f7f1] px-3 py-2 text-[#38463e]">
            <span className="font-semibold text-[var(--forest-dark)]">
              {req.source === "client_clarification"
                ? "Client clarification: "
                : req.quote
                ? "Source quote: "
                : "No source quote: "}
            </span>
            {req.quote ? `“${req.quote}”` : "Not specified in original request."}
          </div>

          {req.reason && (
            <p className="text-[var(--muted)] leading-5">{req.reason}</p>
          )}

          {(req.flags?.length > 0 || req.source === "client_clarification") && (
            <div className="flex flex-wrap items-center gap-1.5">
              {req.source === "client_clarification" && (
                <span className="inline-flex items-center rounded-full border border-[var(--sage-strong)] bg-[var(--sage)] px-2 py-0.5 text-[11px] font-semibold text-[var(--forest-dark)]">
                  Client clarification
                </span>
              )}
              {req.flags.map((flag) => (
                <span
                  key={flag}
                  className="inline-flex items-center gap-1 rounded-full border border-[#f2dcae] bg-[var(--amber-soft)] px-2 py-0.5 text-[11px] font-semibold text-[#925f0d]"
                >
                  <Flag className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>{FLAG_LABELS[flag] || flag}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
