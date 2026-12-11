import React from "react";
import { ArrowLeft, ShieldAlert, Sparkles } from "lucide-react";

const SAMPLES = [
  {
    label: "Use bakery example",
    text: "Build a modern website for my bakery with online ordering. I need it ASAP.",
  },
  {
    label: "Negative constraint",
    text: "Build a bakery website with online ordering. No online payments, just an order form.",
  },
  {
    label: "Conflicting pages",
    text: "Make it fast, ASAP. Build a website with three pages and five pages for my catering studio.",
  },
];

const MAX_CHARS = 5000;

export default function RequestPage({
  requestText,
  setRequestText,
  privacyAck,
  setPrivacyAck,
  loadingAnalyze,
  analyzeError,
  healthInfo,
  onAnalyze,
  onBackToDashboard,
}) {
  return (
    <div className="page-enter mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:py-12">
      <button
        type="button"
        onClick={onBackToDashboard}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All briefs
      </button>
      <header className="mb-8 mt-7">
        <p className="text-sm font-bold tracking-wide text-[var(--forest)]">01 · EvidenceLock</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Paste the client request</h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-[var(--muted)]">
          Paste the message as you received it, or choose a sample to try a review.
        </p>
      </header>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onAnalyze();
        }}
        className="space-y-6 rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="client-request-textarea"
            className="text-sm font-semibold text-[var(--ink)]"
          >
            Original client message
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => setRequestText(sample.text)}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1.5 text-sm font-semibold text-[var(--forest)] hover:bg-[var(--sage)]"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>{sample.label}</span>
              </button>
            ))}
          </div>
        </div>

        <textarea
          id="client-request-textarea"
          maxLength={MAX_CHARS}
          value={requestText}
          onChange={(e) => setRequestText(e.target.value)}
          placeholder="Paste one project request here…"
          className="min-h-[280px] w-full rounded-xl border border-[var(--line)] bg-[#fbfcfa] p-4 text-base leading-7 text-[var(--ink)] placeholder:text-[#96a19a]"
        />

        {/* Privacy Notice */}
        <div className="rounded-xl border border-[#dce8dc] bg-[#f4f8f3] p-3.5">
          <label className="flex items-start gap-2.5 text-sm leading-6 text-[#38463e]">
            <input
              type="checkbox"
              checked={privacyAck}
              onChange={(e) => setPrivacyAck(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#b8c4bc] text-[var(--forest)]"
            />
            <span>
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink)]">
                <ShieldAlert className="h-3.5 w-3.5 text-[var(--forest)]" aria-hidden="true" />
                Privacy &amp; AI notice:
              </span>{" "}
              Ephemeral in-memory review with no permanent database logs.
              {healthInfo?.gemini_configured
                ? " Uses server-side Gemini API for structured extraction."
                : " Running with the local Python rule engine."}
            </span>
          </label>
        </div>

        {analyzeError && (
          <div
            role="alert"
            className="rounded-xl border border-[#f0c7c3] bg-[var(--rose-soft)] px-4 py-3 text-sm text-[#984640]"
          >
            {analyzeError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-[var(--muted)]">
            {requestText.length} characters
          </span>
          <button
            type="submit"
            disabled={loadingAnalyze || !requestText.trim() || !privacyAck}
            className="rounded-xl bg-[var(--forest)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--forest-dark)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingAnalyze ? "Reviewing request…" : "Review request"}
          </button>
        </div>
      </form>
    </div>
  );
}
