import React from "react";
import {
  ArrowRight,
  GitCompare,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
} from "lucide-react";

const SAMPLES = [
  {
    label: "Bakery proposal example",
    text: "Build a modern website for my bakery with online ordering. I need it ASAP.",
  },
  {
    label: "Negative constraint",
    text: "Build a bakery website with online ordering. No online payments, just an order form.",
  },
  {
    label: "Vague + conflicting pages",
    text: "Make it fast, ASAP. Build a website with three pages and five pages for my catering studio.",
  },
];

const MAX_CHARS = 5000;

export default function RequestStage({
  requestText,
  setRequestText,
  privacyAck,
  setPrivacyAck,
  loading,
  error,
  onAnalyze,
  healthInfo,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10 space-y-8 page-enter">
      {/* Header */}
      <section className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--sage-strong)] bg-white/85 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-[var(--forest)]">
          <span className="h-2 w-2 rounded-full bg-[var(--amber)]" />
          <span>01 Request · Paste Client Message</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-[-0.05em] text-[var(--ink)] sm:text-4xl">
          See the consequences of a decision before committing to it.
        </h1>
        <p className="max-w-2xl text-base leading-7 text-[var(--muted)]">
          Paste a short, unstructured client request from WhatsApp or email. BriefReady
          checks every claim against the source text and prepares a calm review workspace.
        </p>
      </section>

      {/* Main Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-7 card-shadow space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="client-request-input"
            className="text-sm font-semibold text-[var(--ink)]"
          >
            Original client request
          </label>
          <span className="font-mono text-xs text-[var(--muted)]">
            {requestText.length} / {MAX_CHARS} chars
          </span>
        </div>

        <textarea
          id="client-request-input"
          rows={5}
          maxLength={MAX_CHARS}
          value={requestText}
          onChange={(e) => setRequestText(e.target.value)}
          placeholder='e.g. "Build a modern website for my bakery with online ordering. I need it ASAP."'
          className="w-full rounded-xl border border-[var(--line)] bg-[#fbfcfa] px-4 py-3.5 text-sm sm:text-base text-[var(--ink)] placeholder:text-[#96a19a]"
        />

        {/* Sample Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--forest)]" aria-hidden="true" />
            <span>Try a sample:</span>
          </span>
          {SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => setRequestText(sample.text)}
              className="rounded-lg border border-[var(--line)] bg-[var(--cream)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)] hover:bg-[var(--sage)]"
            >
              {sample.label}
            </button>
          ))}
        </div>

        {/* Privacy Notice */}
        <div className="rounded-xl border border-[#dce8dc] bg-[#f4f8f3] p-4">
          <div className="flex items-start gap-3">
            <input
              id="privacy-ack"
              type="checkbox"
              checked={privacyAck}
              onChange={(e) => setPrivacyAck(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[#b8c4bc] text-[var(--forest)]"
            />
            <label htmlFor="privacy-ack" className="text-xs sm:text-sm leading-relaxed text-[#38463e]">
              <span className="font-semibold text-[var(--ink)] inline-flex items-center gap-1 mr-1">
                <ShieldAlert className="h-3.5 w-3.5 text-[var(--forest)]" aria-hidden="true" />
                Privacy &amp; AI processing notice:
              </span>
              The original request stays in the temporary review session. You can explicitly save a generated brief to your account.
              {healthInfo?.gemini_configured
                ? " Client text is sent via a server-side API key to the Gemini API for structured extraction — avoid pasting secrets."
                : " If Gemini is configured, client text is sent to Gemini for extraction. Avoid pasting confidential details."}
            </label>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-xl border border-[#e8c1be] bg-[var(--rose-soft)] px-4 py-3 text-sm text-[#7f2d29]"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rose)]" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="submit"
              className="shrink-0 text-xs font-semibold underline hover:opacity-80"
            >
              Retry
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[var(--muted)]">
            Embedded instructions inside client text are treated strictly as request data.
          </p>
          <button
            type="submit"
            disabled={loading || !privacyAck}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--forest)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#25624a]/15 transition hover:-translate-y-0.5 hover:bg-[var(--forest-dark)] disabled:opacity-60"
          >
            <span>{loading ? "Analyzing & Checking Quotes..." : "Review Requirements"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      {/* 3 Pillars Row matching Landing Page cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="group rounded-2xl border border-[var(--line)] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#afcbb1] card-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--muted)]">01</span>
            <span className="rounded-xl bg-[var(--sage)] p-2 text-[var(--forest)] transition group-hover:bg-[var(--forest)] group-hover:text-white">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-4 text-base font-semibold tracking-[-0.02em] text-[var(--ink)]">
            EvidenceLock
          </h2>
          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            Verified source quotes for every confirmed item; unsupported AI quotes are downgraded for human review.
          </p>
        </div>

        <div className="group rounded-2xl border border-[var(--line)] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#afcbb1] card-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--muted)]">02</span>
            <span className="rounded-xl bg-[var(--sage)] p-2 text-[var(--forest)] transition group-hover:bg-[var(--forest)] group-hover:text-white">
              <GitCompare className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-4 text-base font-semibold tracking-[-0.02em] text-[var(--ink)]">
            ScopeIQ Preview
          </h2>
          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            Compare two possible answers side by side on a temporary copy without modifying your confirmed brief.
          </p>
        </div>

        <div className="group rounded-2xl border border-[var(--line)] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#afcbb1] card-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--muted)]">03</span>
            <span className="rounded-xl bg-[var(--sage)] p-2 text-[var(--forest)] transition group-hover:bg-[var(--forest)] group-hover:text-white">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <h2 className="mt-4 text-base font-semibold tracking-[-0.02em] text-[var(--ink)]">
            ClarityLoop
          </h2>
          <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
            Apply client answers to update checklists, remove irrelevant questions, and undo anytime.
          </p>
        </div>
      </section>
    </div>
  );
}
