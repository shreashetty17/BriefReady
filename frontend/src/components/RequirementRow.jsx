import React from "react";
import { AlertTriangle, Check, ChevronDown, Flag, HelpCircle } from "lucide-react";

const STATUS_META = {
  confirmed: {
    label: "CONFIRMED",
    icon: Check,
    badgeClass: "bg-[var(--accent)] text-[#24283a] border-[#292d43]",
    iconBoxClass: "bg-[var(--accent)] text-[#24283a] border-[#292d43]",
    rowAccent: "",
  },
  unclear: {
    label: "UNCLEAR",
    icon: AlertTriangle,
    badgeClass: "bg-[#fffbeb] text-[#925f0d] border-[#292d43]",
    iconBoxClass: "bg-[#f99c00] text-[#24283a] border-[#292d43]",
    rowAccent: "",
  },
  missing: {
    label: "MISSING",
    icon: HelpCircle,
    badgeClass: "bg-[#d40924] text-white border-[#292d43]",
    iconBoxClass: "bg-[#fef2f2] text-[#d40924] border-[#292d43]",
    rowAccent: "missing-stripes",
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
 * Expandable Neo-Brutalist requirement row used in ReviewPage and BriefPage.
 */
export default function RequirementRow({ req, expanded, onToggle }) {
  const meta = STATUS_META[req.status] || STATUS_META.unclear;
  const Icon = meta.icon;

  return (
    <div
      className={`border-2 border-[#292d43] bg-white transition ${
        expanded ? "shadow-brutal-sm" : "hover:bg-[#fbfaf8]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className={`flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left ${meta.rowAccent}`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center border-2 ${meta.iconBoxClass}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="break-words text-sm font-semibold text-[var(--ink)]">
            {req.statement}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`border-2 px-2 py-0.5 font-mono text-[10px] font-black uppercase ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#24283a] transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {expanded && (
        <div className="space-y-2 border-t-2 border-[#292d43] bg-[#f8f9f5] px-3.5 py-3 text-xs">
          <div className="border-2 border-[#292d43] bg-white px-3 py-2 text-[#24283a]">
            <span className="font-mono font-black uppercase">
              {req.source === "client_clarification"
                ? "CLIENT CLARIFICATION: "
                : req.quote
                ? "SOURCE QUOTE: "
                : "NO SOURCE QUOTE: "}
            </span>
            {req.quote ? `“${req.quote}”` : "Not specified in original request."}
          </div>

          {req.reason && (
            <p className="leading-5 text-[#58546a]">{req.reason}</p>
          )}

          {(req.flags?.length > 0 || req.source === "client_clarification") && (
            <div className="flex flex-wrap items-center gap-1.5">
              {req.source === "client_clarification" && (
                <span className="border-2 border-[#292d43] bg-[var(--accent)] px-2 py-0.5 font-mono text-[10px] font-black uppercase text-[#24283a]">
                  Client clarification
                </span>
              )}
              {req.flags.map((flag) => (
                <span
                  key={flag}
                  className="inline-flex items-center gap-1 border-2 border-[#292d43] bg-[#fffbeb] px-2 py-0.5 font-mono text-[10px] font-black uppercase text-[#925f0d]"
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
