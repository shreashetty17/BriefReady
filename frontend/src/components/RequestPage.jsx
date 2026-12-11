import React from "react";
import { ArrowLeft, ArrowRight, ShieldAlert } from "lucide-react";
import { UPLOADED_EXAMPLES } from "../reviewExamples.js";
import SampleReviewTiles from "./SampleReviewTiles.jsx";

const MAX_CHARS = 5000;
const REVIEW_FIELDS = [
  { key: "Confirmed", text: "Details the client clearly asked for." },
  { key: "Unclear", text: "Wording that could mean different things." },
  { key: "Missing", text: "Details your client still needs to provide." },
  { key: "Questions", text: "Follow-up questions to clarify the scope." },
];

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
  const sample = UPLOADED_EXAMPLES.find((example) => example.request === requestText);
  const words = requestText.trim() ? requestText.trim().split(/\s+/).length : 0;

  return (
    <div className="page-enter bg-brutal-grid min-h-screen">
      <div className="mx-auto max-w-[1560px] px-5 py-8 sm:px-8 lg:py-10">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All briefs
        </button>
        <header className="mb-7 mt-5">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#58546a]">Step 1 of 4</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Add the client’s request</h1>
          <p className="mt-2 text-base text-[#58546a]">Paste your own message or choose a sample to get started.</p>
        </header>

        <div role="group" aria-label="Sample requests" className="grid gap-3 sm:grid-cols-3">
          {UPLOADED_EXAMPLES.map((example) => (
            <button
              key={example.id}
              type="button"
              onClick={() => setRequestText(example.request)}
              aria-pressed={sample?.id === example.id}
              disabled={loadingAnalyze}
              className={`min-h-12 border-2 border-[#292d43] px-3 py-2.5 text-left font-mono text-xs font-black uppercase tracking-wide sm:px-4 ${sample?.id === example.id
                ? "bg-[var(--accent)] shadow-brutal"
                : "bg-white hover:bg-[#edf3ff]"}`}
            >
              {example.tabLabel}
            </button>
          ))}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onAnalyze();
          }}
          className="mt-6 grid grid-cols-1 border-4 border-[#292d43] bg-white shadow-brutal-lg xl:grid-cols-2"
        >
          <div className="flex min-w-0 flex-col border-b-4 border-[#292d43] p-4 sm:p-6 xl:border-b-0 xl:border-r-4">
            <label htmlFor="client-request-textarea" className="font-mono text-xs font-black uppercase tracking-wider">
              <span aria-hidden="true">1 · </span>Original client message
            </label>
            <textarea
              id="client-request-textarea"
              maxLength={MAX_CHARS}
              value={requestText}
              onChange={(event) => setRequestText(event.target.value)}
              placeholder="Paste the original client message…"
              disabled={loadingAnalyze}
              className="mt-4 min-h-[200px] w-full resize-y border-2 border-[#292d43] bg-[#f8f9f5] p-4 text-base leading-7 placeholder:text-[#697083] sm:min-h-[250px]"
            />
            <div className="mt-3 flex flex-wrap justify-between gap-2 font-mono text-xs uppercase text-[#58546a]">
              <span>{requestText.length} / {MAX_CHARS} characters</span>
              <span>{words} {words === 1 ? "word" : "words"}</span>
            </div>
            <div className="mt-6 border-2 border-[#292d43] bg-[#edf3ff] p-3 xl:mt-auto">
              <label className="flex items-start gap-2.5 text-sm leading-6">
                <input
                  type="checkbox"
                  checked={privacyAck}
                  onChange={(event) => setPrivacyAck(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#3e4e68]"
                />
                <span>
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    Before you continue:
                  </span>{" "}
                  This review is temporary unless you save it to an account.
                  {healthInfo?.gemini_configured && " The message is sent to Gemini for analysis. Avoid including confidential details."}
                </span>
              </label>
            </div>
          </div>

          <div className="flex min-w-0 flex-col bg-[#0a0a0a] p-4 text-white sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[var(--accent)]">
                2 · BriefReady output
              </h2>
              {sample && (
                <span className="bg-[var(--accent)] px-2 py-1 font-mono text-xs font-bold text-[#24283a]">Sample preview</span>
              )}
            </div>
            <div className="my-4 flex-1" aria-live="polite">
              {!sample && (
                <p className="mb-4 text-sm text-[#e0e4ee]">
                  {requestText.trim() ? "Run the review to see results for your message." : "Add a client message to begin, or choose a sample to preview the output."}
                </p>
              )}
              <SampleReviewTiles slots={sample?.slots ?? REVIEW_FIELDS} />
            </div>
            {analyzeError && (
              <p role="alert" className="mb-4 border border-[#f0c7c3] bg-[#44232c] p-3 text-sm text-white">{analyzeError}</p>
            )}
            <div className="border-2 border-[#292d43] bg-[var(--accent)] p-3 text-[#24283a]">
              <button
                type="submit"
                disabled={loadingAnalyze || !requestText.trim() || !privacyAck}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#24283a] px-4 py-3 font-mono text-sm font-black uppercase text-[var(--accent)] hover:bg-[#383d54] disabled:cursor-not-allowed disabled:bg-[#414659]"
              >
                {loadingAnalyze ? "Checking the request…" : "Review request"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
