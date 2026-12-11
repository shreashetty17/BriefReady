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
  Zap,
} from "lucide-react";
import RequirementRow from "./RequirementRow.jsx";
import ScopeIQPanel from "./ScopeIQPanel.jsx";
import { formatQuestionsForClient } from "../utils/briefFormat.js";

const SAMPLES = [
  {
    label: "Bakery example",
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
      <p className="whitespace-pre-wrap text-sm leading-6 text-[#0b132b]">
        {text}
      </p>
    );
  }

  const before = text.slice(0, selectedReq.quote_start);
  const match = text.slice(selectedReq.quote_start, selectedReq.quote_end);
  const after = text.slice(selectedReq.quote_end);

  return (
    <p className="whitespace-pre-wrap text-sm leading-6 text-[#0b132b]">
      {before}
      <mark className="border-2 border-[#0b132b] bg-[#2ee59d] px-1.5 py-0.5 font-bold text-[#0b132b]">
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

  const openQuestions = (session?.questions || []).filter(
    (q) => q.status === "open"
  );
  const currentQuestion =
    openQuestions.find((q) => q.id === activeQuestionId) ||
    openQuestions[0] ||
    null;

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

  const handleSave = () => {
    if (!session) return;
    onSaveToDashboard(session);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleSaveAndOpen = () => {
    if (!session) return;
    onSaveToDashboard(session);
    onOpenBrief();
  };

  return (
    <div className="page-enter mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-[#0b132b] pb-6">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase tracking-[0.08em] text-[#475569] hover:text-[#0b132b]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All briefs</span>
          </button>
          <div>
            <span className="inline-block border-2 border-[#0b132b] bg-[#2448e8] px-2.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-[0.14em] text-white">
              New project review
            </span>
            <h1 className="mt-2 text-2xl font-black uppercase tracking-[-0.03em] sm:text-3xl">
              Separate evidence from assumptions.
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!session}
            onClick={handleSave}
            className="border-2 border-[#0b132b] bg-white px-4 py-2.5 font-mono text-xs font-black uppercase tracking-[0.08em] text-[#0b132b] shadow-brutal-sm brutal-press disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savedToast ? "Saved!" : "Save brief"}
          </button>
          <button
            type="button"
            disabled={!session}
            onClick={handleSaveAndOpen}
            className="inline-flex items-center gap-1.5 border-2 border-[#0b132b] bg-[#0b132b] px-4 py-2.5 font-mono text-xs font-black uppercase tracking-[0.08em] text-[#2ee59d] shadow-brutal-sm brutal-press disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Save &amp; open</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 2-Column Workspace */}
      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_1.05fr]">
        {/* Left Column: 01 EvidenceLock */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="inline-block border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-[0.14em]">
                01 · EvidenceLock
              </span>
              <h2 className="mt-2 text-3xl font-black uppercase tracking-[-0.04em]">
                Paste the client request
              </h2>
            </div>
            <span className="font-mono text-[11px] font-bold uppercase text-[#475569]">
              Original wording stays intact
            </span>
          </div>

          <form
            onSubmit={handleSubmitRequest}
            className="space-y-4 border-4 border-[#0b132b] bg-white p-5 shadow-brutal-lg"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="client-request-textarea"
                className="font-mono text-xs font-black uppercase tracking-[0.08em]"
              >
                Original client message
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {SAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setRequestText(sample.text)}
                    className="inline-flex items-center gap-1 border-2 border-[#0b132b] bg-[#f3f6fc] px-2.5 py-1 font-mono text-[10px] font-black uppercase hover:bg-[#2ee59d]"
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
              className="min-h-[220px] w-full border-2 border-[#0b132b] bg-[#f3f6fc] p-4 text-base leading-7 text-[#0b132b] placeholder:text-[#64748b]"
            />

            {/* Privacy Notice */}
            <div className="border-2 border-[#0b132b] bg-[#f3f6fc] p-3.5">
              <label className="flex items-start gap-2.5 text-xs leading-5 text-[#0b132b]">
                <input
                  type="checkbox"
                  checked={privacyAck}
                  onChange={(e) => setPrivacyAck(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#0b132b]"
                />
                <span>
                  <span className="inline-flex items-center gap-1 font-mono font-black uppercase text-[#2448e8]">
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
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
                className="border-2 border-[#0b132b] bg-[#fff1f3] px-4 py-3 text-xs font-bold text-[#ff3b5c]"
              >
                {analyzeError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono text-xs font-bold uppercase text-[#475569]">
                {requestText.length} CHARS
              </span>
              <button
                type="submit"
                disabled={loadingAnalyze}
                className="inline-flex items-center gap-2 border-2 border-[#0b132b] bg-[#2ee59d] px-5 py-3 font-mono text-xs font-black uppercase tracking-[0.1em] text-[#0b132b] shadow-brutal brutal-press hover:bg-[#22d38d] disabled:opacity-60"
              >
                <Zap className="h-4 w-4" aria-hidden="true" />
                <span>
                  {loadingAnalyze ? "REVIEWING REQUEST…" : "REVIEW REQUEST"}
                </span>
              </button>
            </div>
          </form>

          {session ? (
            <div className="space-y-2 border-4 border-[#0b132b] bg-white p-4 shadow-brutal">
              <p className="font-mono text-[11px] font-black uppercase tracking-[0.12em] text-[#2448e8]">
                SOURCE HIGHLIGHT · CLICK A REQUIREMENT ON THE RIGHT
              </p>
              <div className="border-2 border-[#0b132b] bg-[#f3f6fc] p-3.5">
                <HighlightedOriginalText
                  text={session.original_request}
                  selectedReq={selectedReq}
                />
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-[#0b132b] bg-white p-6">
              <h3 className="font-mono text-sm font-black uppercase">
                A good review starts with the exact message.
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-[#475569]">
                Do not tidy it first. Unclear words like “modern” and “ASAP” are
                useful signals.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Empty or Active Review */}
        <div>
          {!session ? (
            <div className="flex min-h-[430px] flex-col items-center justify-center border-4 border-dashed border-[#0b132b] bg-white p-8 text-center shadow-brutal">
              <div className="mb-4 flex h-12 w-12 items-center justify-center border-2 border-[#0b132b] bg-[#2ee59d]">
                <ShieldCheck className="h-6 w-6 text-[#0b132b]" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight">
                Your review will appear here.
              </h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#475569]">
                We will show confirmed details, unclear wording, and missing
                decisions side by side.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Review Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[#0b132b] bg-white p-4 shadow-brutal">
                <div>
                  <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-[#2448e8]">
                    02 · Review
                  </p>
                  <h2 className="mt-0.5 text-2xl font-black uppercase tracking-[-0.03em]">
                    {session.project_title}
                  </h2>
                </div>
                <span
                  className={`border-2 border-[#0b132b] px-3 py-1 font-mono text-xs font-black uppercase ${
                    session.readiness.is_ready
                      ? "bg-[#2ee59d] text-[#0b132b]"
                      : "bg-[#fff8e1] text-[#925f0d]"
                  }`}
                >
                  {session.readiness.is_ready
                    ? "READY TO QUOTE"
                    : "NEEDS CLARITY"}
                </span>
              </div>

              {/* 3 Status Tiles */}
              <div className="grid grid-cols-3 gap-3">
                <div className="border-2 border-[#0b132b] bg-[#2ee59d] p-3 text-center shadow-brutal-sm">
                  <p className="text-2xl font-black">{confirmedCount}</p>
                  <p className="font-mono text-[10px] font-black uppercase">
                    Confirmed
                  </p>
                </div>
                <div className="border-2 border-[#0b132b] bg-[#fff8e1] p-3 text-center shadow-brutal-sm">
                  <p className="text-2xl font-black text-[#925f0d]">
                    {unclearCount}
                  </p>
                  <p className="font-mono text-[10px] font-black uppercase text-[#925f0d]">
                    Unclear
                  </p>
                </div>
                <div className="border-2 border-[#0b132b] bg-[#fff1f3] p-3 text-center shadow-brutal-sm missing-stripes">
                  <p className="text-2xl font-black text-[#ff3b5c]">
                    {missingCount}
                  </p>
                  <p className="font-mono text-[10px] font-black uppercase text-[#ff3b5c]">
                    Missing
                  </p>
                </div>
              </div>

              {/* Warnings */}
              {session.warnings?.length > 0 && (
                <div
                  role="status"
                  className="space-y-1.5 border-2 border-[#0b132b] bg-[#fff8e1] px-4 py-3 text-xs font-bold text-[#925f0d] shadow-brutal-sm"
                >
                  {session.warnings.map((w, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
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
                  className="border-2 border-[#0b132b] bg-[#fff1f3] px-4 py-3 text-xs font-bold text-[#ff3b5c]"
                >
                  {actionError}
                </div>
              )}

              {/* Requirement Review Card */}
              <div className="space-y-3 border-4 border-[#0b132b] bg-white p-5 shadow-brutal">
                <div className="flex items-center justify-between border-b-2 border-[#0b132b] pb-2.5">
                  <h3 className="font-mono text-xs font-black uppercase tracking-[0.1em]">
                    Requirement review
                  </h3>
                  <span className="font-mono text-[10px] font-bold uppercase text-[#475569]">
                    Click to inspect quote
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
              <div className="space-y-3.5 border-4 border-[#0b132b] bg-[#2448e8] p-5 text-white shadow-brutal">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-[#2ee59d]">
                      03 · ClarityLoop
                    </p>
                    <h3 className="mt-1 text-lg font-black uppercase tracking-tight">
                      Record the client’s actual answer
                    </h3>
                  </div>

                  {session.can_undo && (
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={onUndo}
                      className="inline-flex items-center gap-1.5 border-2 border-[#0b132b] bg-white px-3 py-1.5 font-mono text-[11px] font-black uppercase text-[#0b132b] shadow-brutal-sm brutal-press"
                    >
                      <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Undo ({session.undo_count})</span>
                    </button>
                  )}
                </div>

                <p className="text-xs font-medium text-[#dbeafe]">
                  Answers update the brief only after you review them.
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
                            className={`border-2 border-[#0b132b] px-2.5 py-1 font-mono text-[10px] font-black uppercase ${
                              q.id === currentQuestion.id
                                ? "bg-[#2ee59d] text-[#0b132b]"
                                : "bg-white text-[#0b132b] hover:bg-[#f3f6fc]"
                            }`}
                          >
                            {idx + 1}. {q.field_key.replace("_", " ")}
                          </button>
                        ))}
                      </div>
                    )}

                    <p className="border-2 border-[#0b132b] bg-white px-3 py-2 text-sm font-bold text-[#0b132b]">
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
                      className="w-full border-2 border-[#0b132b] bg-white p-3 text-sm text-[#0b132b]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleUseExampleReply}
                        className="font-mono text-xs font-black uppercase text-[#2ee59d] underline underline-offset-4"
                      >
                        Use example reply
                      </button>

                      <div className="flex items-center gap-2">
                        {currentQuestion.has_preview && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => onRunPreview(currentQuestion.id)}
                            className="inline-flex items-center gap-1 border-2 border-[#0b132b] bg-white px-3 py-2 font-mono text-[11px] font-black uppercase text-[#0b132b] shadow-brutal-sm brutal-press"
                          >
                            <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Compare</span>
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={busyAction || !clientAnswer.trim()}
                          className="border-2 border-[#0b132b] bg-[#2ee59d] px-4 py-2 font-mono text-xs font-black uppercase text-[#0b132b] shadow-brutal-sm brutal-press hover:bg-[#22d38d] disabled:opacity-50"
                        >
                          Apply clarification
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <p className="border-2 border-[#0b132b] bg-[#2ee59d] px-3 py-2 font-mono text-xs font-black uppercase text-[#0b132b]">
                    All priority questions resolved ✓
                  </p>
                )}
              </div>

              {/* ScopeIQ */}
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
                <div className="border-4 border-[#0b132b] bg-white p-4 shadow-brutal">
                  <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-[#2448e8]">
                    Deliverables
                  </p>
                  <h4 className="mt-1 text-base font-black uppercase">
                    Draft checklist
                  </h4>
                  {session.checklist.length === 0 ? (
                    <p className="mt-3 text-xs text-[#475569]">
                      No deliverables confirmed yet.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-1.5 text-xs font-medium text-[#0b132b]">
                      {session.checklist.map((item) => (
                        <li key={item.id} className="flex items-start gap-2">
                          <span>{item.checked ? "☑" : "☐"}</span>
                          <span>{item.text}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="border-4 border-[#0b132b] bg-white p-4 shadow-brutal">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-[#475569]">
                        Questions to send
                      </p>
                      <h4 className="mt-1 text-base font-black uppercase">
                        Priority clarifications
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyQuestions}
                      className="inline-flex items-center gap-1 border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-1 font-mono text-[10px] font-black uppercase text-[#0b132b] shadow-brutal-sm"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>{copiedQuestions ? "Copied" : "Copy"}</span>
                    </button>
                  </div>

                  {openQuestions.length === 0 ? (
                    <p className="mt-3 font-mono text-xs font-bold uppercase text-[#0b132b]">
                      No open questions remaining.
                    </p>
                  ) : (
                    <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs font-medium text-[#0b132b]">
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
