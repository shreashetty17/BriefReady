import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Copy,
  GitCompare,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Undo2,
} from "lucide-react";
import RequirementRow from "./RequirementRow.jsx";
import ScopeIQPanel from "./ScopeIQPanel.jsx";
import { formatQuestionsForClient } from "../utils/briefFormat.js";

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

function HighlightedOriginalText({ text, selectedReq }) {
  if (
    !selectedReq ||
    selectedReq.quote_start == null ||
    selectedReq.quote_end == null ||
    selectedReq.quote_start < 0 ||
    selectedReq.quote_end > text.length
  ) {
    return (
      <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--ink)]">
        {text}
      </p>
    );
  }

  const before = text.slice(0, selectedReq.quote_start);
  const match = text.slice(selectedReq.quote_start, selectedReq.quote_end);
  const after = text.slice(selectedReq.quote_end);

  return (
    <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--ink)]">
      {before}
      <mark className="rounded-md border border-[var(--sage-strong)] bg-[#cde4d4] px-1.5 py-0.5 font-semibold text-[var(--forest-dark)]">
        {match}
      </mark>
      {after}
    </p>
  );
}

export default function ReviewPage({
  requestText,
  setRequestText,
  privacyAck,
  setPrivacyAck,
  session,
  preview,
  loadingAnalyze,
  analyzeError,
  busyAction,
  actionError,
  healthInfo,
  onAnalyze,
  onRunPreview,
  onClosePreview,
  onClarify,
  onUndo,
  onSaveToDashboard,
  persistent,
  onOpenBrief,
  onBackToDashboard,
}) {
  const [expandedReqId, setExpandedReqId] = useState(
    session?.requirements?.[0]?.id || null
  );
  const [activeQuestionId, setActiveQuestionId] = useState(null);
  const [clientAnswer, setClientAnswer] = useState("");
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [compareOpts, setCompareOpts] = useState({ a: null, b: null });
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const openQuestions = (session?.questions || []).filter((q) => q.status === "open");
  const currentQuestion =
    openQuestions.find((q) => q.id === activeQuestionId) || openQuestions[0] || null;

  const previewQuestion =
    openQuestions.find((q) => q.has_preview) ||
    (session?.questions || []).find((q) => q.has_preview) ||
    null;

  const selectedReq =
    session?.requirements?.find((r) => r.id === expandedReqId) || null;

  const confirmedCount =
    session?.requirements?.filter((r) => r.status === "confirmed").length || 0;
  const unclearCount =
    session?.requirements?.filter((r) => r.status === "unclear").length || 0;
  const missingCount =
    session?.requirements?.filter((r) => r.status === "missing").length || 0;

  useEffect(() => {
    if (session?.requirements?.length && !expandedReqId) {
      setExpandedReqId(session.requirements[0].id);
    }
  }, [session?.session_id]);

  // Automatically load ScopeIQ preview when a session has a previewable decision
  useEffect(() => {
    if (session && previewQuestion && !preview && !busyAction) {
      onRunPreview(previewQuestion.id);
    }
  }, [session?.session_id, previewQuestion?.id]);

  const handleSubmitRequest = (e) => {
    e.preventDefault();
    onAnalyze();
  };

  const handleSubmitClarify = async (e) => {
    e.preventDefault();
    if (!currentQuestion || !clientAnswer.trim()) return;
    const ok = await onClarify(
      currentQuestion.id,
      clientAnswer.trim(),
      selectedOptionId
    );
    if (ok) {
      setClientAnswer("");
      setSelectedOptionId(null);
      setActiveQuestionId(null);
    }
  };

  const handleUseExampleReply = () => {
    if (!currentQuestion) return;
    if (currentQuestion.id === "ordering") {
      setClientAnswer("No online payments. Just a form.");
      setSelectedOptionId("order_form");
    } else if (currentQuestion.id === "completion") {
      setClientAnswer("A test order reaches the owner");
      setSelectedOptionId(null);
    } else if (currentQuestion.options?.length) {
      setClientAnswer(currentQuestion.options[0].short_summary);
      setSelectedOptionId(currentQuestion.options[0].id);
    } else {
      setClientAnswer("Confirmed with client over email.");
      setSelectedOptionId(null);
    }
  };

  const handleCopyQuestions = async () => {
    if (!session) return;
    try {
      await navigator.clipboard.writeText(formatQuestionsForClient(session));
      setCopiedQuestions(true);
      setTimeout(() => setCopiedQuestions(false), 2000);
    } catch {
      setCopiedQuestions(false);
    }
  };

  const handleSave = async () => {
    if (!session || !(await onSaveToDashboard(session))) return;
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleSaveAndOpen = async () => {
    if (!session || !(await onSaveToDashboard(session))) return;
    onOpenBrief();
  };

  return (
    <div className="page-enter mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All briefs</span>
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
              New project review
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em]">
              Separate evidence from assumptions.
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!session || busyAction}
            onClick={handleSave}
            title={persistent ? "Save the original request and review to your private account" : undefined}
            className="rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--forest)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savedToast ? "Saved!" : "Save brief"}
          </button>
          <button
            type="button"
            disabled={!session || busyAction}
            onClick={handleSaveAndOpen}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--forest)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--forest-dark)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Save &amp; open</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {persistent && session && (
        <p className="mt-4 text-sm text-[var(--muted)]">Saving stores this review and the original client request in your private account.</p>
      )}

      {/* 2-Column Workspace */}
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.05fr_1fr]">
        {/* Left Column: 01 EvidenceLock */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
                01 · EvidenceLock
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.05em]">
                Paste the client request
              </h2>
            </div>
            <span className="text-xs font-medium text-[var(--muted)]">
              Original wording stays intact
            </span>
          </div>

          <form
            onSubmit={handleSubmitRequest}
            className="space-y-4 rounded-2xl border border-[var(--line)] bg-white p-4 card-shadow sm:p-5"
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--forest)] hover:underline"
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
              className="min-h-[240px] w-full rounded-xl border border-[var(--line)] bg-[#fbfcfa] p-4 text-base leading-7 text-[var(--ink)] placeholder:text-[#96a19a]"
            />

            {/* Privacy Notice */}
            <div className="rounded-xl border border-[#dce8dc] bg-[#f4f8f3] p-3.5">
              <label className="flex items-start gap-2.5 text-xs leading-5 text-[#38463e]">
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
                disabled={loadingAnalyze}
                className="rounded-xl bg-[var(--forest)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--forest-dark)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingAnalyze ? "Reviewing request…" : "Review request"}
              </button>
            </div>
          </form>

          {session ? (
            <div className="rounded-2xl border border-[#dce8dc] bg-[#f0f7ee] p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--forest)]">
                Source highlight · Click a requirement on the right
              </p>
              <div className="rounded-xl border border-[var(--line)] bg-white p-3.5">
                <HighlightedOriginalText
                  text={session.original_request}
                  selectedReq={selectedReq}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#c3d5c5] bg-[#f7fbf5] p-6">
              <h3 className="text-base font-semibold tracking-[-0.02em] text-[var(--ink)]">
                A good review starts with the exact message.
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
                Do not tidy it first. Unclear words like “modern” and “ASAP” are
                useful signals.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Empty or Active Review */}
        <div>
          {!session ? (
            <div className="flex min-h-[430px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--line)] bg-white/60 p-8 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--sage)] text-[var(--forest)]">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold tracking-[-0.03em]">
                Your review will appear here.
              </h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
                We will show confirmed details, unclear wording, and missing
                decisions side by side.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Review Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
                    02 · Review
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-[-0.04em]">
                    {session.project_title}
                  </h2>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    session.readiness.is_ready
                      ? "bg-[var(--sage)] text-[var(--forest-dark)]"
                      : "bg-[var(--amber-soft)] text-[#925f0d]"
                  }`}
                >
                  {session.readiness.is_ready ? "Ready to quote" : "Needs clarity"}
                </span>
              </div>

              {/* 3 Status Tiles */}
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-[var(--sage)] p-3 text-center">
                  <p className="text-2xl font-semibold text-[var(--forest)]">
                    {confirmedCount}
                  </p>
                  <p className="text-xs font-semibold text-[var(--forest-dark)]">
                    Confirmed
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--amber-soft)] p-3 text-center">
                  <p className="text-2xl font-semibold text-[#a56d13]">
                    {unclearCount}
                  </p>
                  <p className="text-xs font-semibold text-[#925f0d]">
                    Unclear
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--rose-soft)] p-3 text-center">
                  <p className="text-2xl font-semibold text-[var(--rose)]">
                    {missingCount}
                  </p>
                  <p className="text-xs font-semibold text-[#984640]">
                    Missing
                  </p>
                </div>
              </div>

              {/* Warnings */}
              {session.warnings?.length > 0 && (
                <div
                  role="status"
                  className="space-y-1.5 rounded-2xl border border-[#f2dcae] bg-[var(--amber-soft)] px-4 py-3 text-xs text-[#7b500b]"
                >
                  {session.warnings.map((w, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a56d13]"
                        aria-hidden="true"
                      />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}

              {actionError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#f0c7c3] bg-[var(--rose-soft)] px-4 py-3 text-sm text-[#984640]"
                >
                  {actionError}
                </div>
              )}

              {/* Requirement Review Card */}
              <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold tracking-[-0.02em]">
                    Requirement review
                  </h3>
                  <span className="text-xs text-[var(--muted)]">
                    Click an item to inspect evidence
                  </span>
                </div>
                <div className="space-y-2">
                  {session.requirements.map((req) => (
                    <RequirementRow
                      key={req.id}
                      req={req}
                      expanded={expandedReqId === req.id}
                      onToggle={() =>
                        setExpandedReqId(expandedReqId === req.id ? null : req.id)
                      }
                    />
                  ))}
                </div>
              </div>

              {/* 03 · ClarityLoop */}
              <div className="space-y-3.5 rounded-2xl border border-[#cfe3d0] bg-[#f1f8ef] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
                      03 · ClarityLoop
                    </p>
                    <h3 className="mt-1 text-lg font-semibold tracking-[-0.02em]">
                      Record the client’s actual answer
                    </h3>
                  </div>

                  {session.can_undo && (
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={onUndo}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--forest)]"
                    >
                      <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Undo ({session.undo_count})</span>
                    </button>
                  )}
                </div>

                <p className="text-xs leading-5 text-[var(--muted)]">
                  Answers update the brief only after you review them. Try the worked
                  example below.
                </p>

                {currentQuestion ? (
                  <form onSubmit={handleSubmitClarify} className="space-y-3">
                    {openQuestions.length > 1 && (
                      <div className="flex flex-wrap gap-1.5">
                        {openQuestions.map((q, idx) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              setActiveQuestionId(q.id);
                              setSelectedOptionId(null);
                              if (q.has_preview) {
                                onRunPreview(q.id);
                              }
                            }}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                              q.id === currentQuestion.id
                                ? "border-[var(--forest)] bg-white text-[var(--forest-dark)]"
                                : "border-[var(--line)] bg-white/60 text-[var(--muted)] hover:text-[var(--ink)]"
                            }`}
                          >
                            {idx + 1}. {q.field_key.replace("_", " ")}
                          </button>
                        ))}
                      </div>
                    )}

                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {currentQuestion.question}
                    </p>

                    <textarea
                      rows={2}
                      value={clientAnswer}
                      onChange={(e) => {
                        setClientAnswer(e.target.value);
                        setSelectedOptionId(null);
                      }}
                      placeholder="Paste a reply from your client…"
                      className="w-full rounded-xl border border-[var(--line)] bg-white p-3 text-sm text-[var(--ink)]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleUseExampleReply}
                        className="text-xs font-semibold text-[var(--forest)] hover:underline"
                      >
                        Use example reply
                      </button>

                      <div className="flex items-center gap-2">
                        {currentQuestion.has_preview && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => onRunPreview(currentQuestion.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-[var(--sage-strong)] bg-white px-3 py-2 text-xs font-semibold text-[var(--forest)] hover:bg-[var(--sage)]"
                          >
                            <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Compare options</span>
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={busyAction || !clientAnswer.trim()}
                          className="rounded-xl bg-[var(--forest)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--forest-dark)] disabled:opacity-50"
                        >
                          Apply clarification
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <p className="text-xs font-semibold text-[var(--forest-dark)]">
                    All priority questions have been resolved.
                  </p>
                )}
              </div>

              {/* ScopeIQ · explore, don't commit */}
              {preview && (
                <ScopeIQPanel
                  preview={preview}
                  questionOptions={
                    session.questions.find((q) => q.id === preview.question_id)
                      ?.options || []
                  }
                  selectedOptA={compareOpts.a}
                  selectedOptB={compareOpts.b}
                  onChangeCompare={(qid, a, b) => {
                    setCompareOpts({ a, b });
                    onRunPreview(qid, a, b);
                  }}
                  onClose={onClosePreview}
                  onPrefillReply={(opt) => {
                    setActiveQuestionId(preview.question_id);
                    setClientAnswer(opt.short_summary);
                    setSelectedOptionId(opt.option_id);
                  }}
                />
              )}

              {/* Bottom 2-column grid */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[var(--line)] bg-white p-4 card-shadow">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--forest)]">
                    Deliverables
                  </p>
                  <h4 className="mt-1 text-base font-semibold">
                    Draft checklist
                  </h4>
                  {session.checklist.length === 0 ? (
                    <p className="mt-3 text-xs text-[var(--muted)]">
                      No deliverables confirmed yet.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-1.5 text-xs text-[var(--ink)]">
                      {session.checklist.map((item) => (
                        <li key={item.id} className="flex items-start gap-2">
                          <span>{item.checked ? "☑" : "☐"}</span>
                          <span>{item.text}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-[var(--line)] bg-white p-4 card-shadow">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                        Questions to send
                      </p>
                      <h4 className="mt-1 text-base font-semibold">
                        Priority clarifications
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyQuestions}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)] hover:border-[var(--forest)]"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>{copiedQuestions ? "Copied" : "Copy questions"}</span>
                    </button>
                  </div>

                  {openQuestions.length === 0 ? (
                    <p className="mt-3 text-xs text-[var(--forest)]">
                      No open questions remaining.
                    </p>
                  ) : (
                    <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs text-[var(--ink)]">
                      {openQuestions.slice(0, 4).map((q) => (
                        <li key={q.id}>{q.question}</li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
