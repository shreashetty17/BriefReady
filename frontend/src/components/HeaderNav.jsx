import React from "react";
import { CheckCircle2, AlertCircle, RotateCcw, ShieldCheck, ArrowLeft } from "lucide-react";

const STEPS = [
  { id: "request", num: "01", label: "Request" },
  { id: "review", num: "02", label: "Review" },
  { id: "brief", num: "03", label: "Brief" },
];

export default function HeaderNav({
  activeStep,
  onSelectStep,
  session,
  onResetSession,
  onGoHome,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[#f6f7f3]/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="group flex items-center gap-2.5 text-left"
            title="Back to BriefReady home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--forest)] shadow-sm transition group-hover:bg-[var(--forest-dark)]">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-white" />
            </span>
            <span className="text-lg font-semibold tracking-[-0.03em]">
              <span className="text-[var(--ink)]">Brief</span>
              <span className="text-[var(--forest)]">Ready</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="hidden items-center gap-1 rounded-full border border-[var(--line)] bg-white/80 px-2.5 py-1 text-xs font-medium text-[var(--muted)] transition hover:border-[var(--forest)] hover:text-[var(--ink)] sm:inline-flex"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            <span>Overview</span>
          </button>
        </div>

        <nav
          aria-label="BriefReady workflow steps"
          className="flex items-center rounded-xl border border-[var(--line)] bg-[#e9eee8] p-1"
        >
          {STEPS.map((step) => {
            const disabled = step.id !== "request" && !session;
            const active = activeStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectStep(step.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition ${
                  active
                    ? "bg-white text-[var(--ink)] shadow-sm"
                    : disabled
                    ? "cursor-not-allowed text-[#a3aea7]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span className="font-mono text-[11px] opacity-70">{step.num}</span>
                <span>{step.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {session ? (
            <>
              <div
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  session.readiness.is_ready
                    ? "border-[var(--sage-strong)] bg-[var(--sage)] text-[var(--forest-dark)]"
                    : "border-[#f0d8a8] bg-[var(--amber-soft)] text-[#925f0d]"
                }`}
                title={
                  session.readiness.is_ready
                    ? "All critical decisions resolved"
                    : session.readiness.blocking_reasons.join(" ")
                }
              >
                {session.readiness.is_ready ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--forest)]" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 text-[#a56d13]" aria-hidden="true" />
                )}
                <span>
                  {session.readiness.resolved_count}/{session.readiness.total_count} resolved
                </span>
              </div>

              <button
                type="button"
                onClick={onResetSession}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
                title="Clear ephemeral session from memory and start a new request"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
                <span>Clear &amp; New</span>
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sage-strong)] bg-white/80 px-3 py-1 text-xs font-semibold text-[var(--forest)]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Private by default</span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
