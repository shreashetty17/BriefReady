import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Copy,
  ShieldAlert,
  Undo2,
  Zap,
} from "lucide-react";
import RequirementRow from "./RequirementRow.jsx";
import ScopeIQPanel from "./ScopeIQPanel.jsx";
import { formatQuestionsForClient } from "../utils/briefFormat.js";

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
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#0b132b]">
        {text}
      </p>
    );
  }

  const before = text.slice(0, selectedReq.quote_start);
  const match = text.slice(selectedReq.quote_start, selectedReq.quote_end);
  const after = text.slice(selectedReq.quote_end);

  return (
    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#0b132b]">
      {before}
      <mark className="border-2 border-[#0b132b] bg-[#2ee59d] px-1.5 py-0.5 font-bold text-[#0b132b]">
        {match}
      </mark>
      {after}
    </p>
  );
}

const STEPS = {
  request: { number: 1, title: "EvidenceLock", description: "Paste the client’s original request.", back: "dashboard" },
  review: { number: 2, title: "Review", description: "Check what’s confirmed, unclear, or missing.", back: "request", next: "clarity", nextLabel: "Continue to ClarityLoop" },
  clarity: { number: 3, title: "ClarityLoop", description: "Collect answers to open questions.", back: "review", next: "scopeiq", nextLabel: "Continue to ScopeIQ" },
  scopeiq: { number: 4, title: "ScopeIQ", description: "Compare how possible answers would change the scope.", back: "clarity", next: "brief", nextLabel: "View overall brief" },
};

export default function ReviewPage({
  step, requestText, setRequestText, privacyAck, setPrivacyAck, guestMode = false, session, preview,
  loadingAnalyze, analyzeError, busyAction, actionError, healthInfo, onAnalyze,
  onRunPreview, onClosePreview, onClarify, onUndo, onNavigate,
}) {
  const [expandedReqId, setExpandedReqId] = useState(
    session?.requirements?.[0]?.id || null
  );
  const [activeQuestionId, setActiveQuestionId] = useState(null);
  const [clientAnswer, setClientAnswer] = useState("");
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [compareOpts, setCompareOpts] = useState({ a: null, b: null });
  const [copiedQuestions, setCopiedQuestions] = useState(false);

  const openQuestions = (session?.questions || []).filter(
    (q) => q.status === "open"
  );
  const currentQuestion =
    openQuestions.find((q) => q.id === activeQuestionId) ||
    openQuestions[0] ||
    null;

  const previewQuestions = session?.questions.filter((q) => q.has_preview) || [];
  const [previewQuestionId, setPreviewQuestionId] = useState("");
  const previewQuestion =
    previewQuestions.find((q) => q.id === previewQuestionId) ||
    previewQuestions.find((q) => q.status === "open") ||
    previewQuestions[0];
  const selectedPreview = preview?.question_id === previewQuestion?.id ? preview : null;

  const selectedReq =
    session?.requirements?.find((r) => r.id === expandedReqId) || null;

  const confirmedCount =
    session?.requirements?.filter((r) => r.status === "confirmed").length || 0;
  const unclearCount =
    session?.requirements?.filter((r) => r.status === "unclear").length || 0;
  const missingCount =
    session?.requirements?.filter((r) => r.status === "missing").length || 0;

  const handleSubmitRequest = (event) => {
    event.preventDefault();
    if (session?.original_request === requestText) {
      onNavigate("review");
      return;
    }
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

  const { number, title, description, back, next, nextLabel } = STEPS[step];

  return (
    <div className="page-enter mx-auto max-w-6xl space-y-7 px-5 py-7 sm:px-8 lg:py-10">
      <header className="space-y-2 border-b-4 border-[#0b132b] pb-5">
        <button
          type="button"
          onClick={() => onNavigate(back)}
          disabled={busyAction || loadingAnalyze}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#475569] hover:text-[#0b132b] disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {step === "request" ? "All briefs" : "Back"}
        </button>
        <p className="font-mono text-xs font-black uppercase text-[#2448e8]">Step {number} of 5</p>
        <h1 className="text-3xl font-black tracking-tight">{title}</h1>
        <p className="text-sm text-[#475569]">{description}</p>
      </header>

      {actionError && (step === "clarity" || step === "scopeiq") && (
        <p role="alert" className="border-2 border-[#0b132b] bg-[#fff1f3] p-3 text-sm font-bold">
          {actionError}
        </p>
      )}

      {step === "request" && (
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
                {guestMode
                  ? "This review is saved in your temporary guest session and may be cleared when the browser session ends or the service restarts. Use sample or synthetic text; avoid sensitive client information."
                  : "This request and its review are saved to your account. You can delete the brief from your dashboard."}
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
              disabled={loadingAnalyze || !privacyAck || !requestText.trim()}
              className="inline-flex items-center gap-2 border-2 border-[#0b132b] bg-[#2ee59d] px-5 py-3 font-mono text-xs font-black uppercase tracking-[0.1em] text-[#0b132b] shadow-brutal brutal-press hover:bg-[#22d38d] disabled:opacity-60"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span>
                {loadingAnalyze ? "REVIEWING REQUEST…" : "REVIEW REQUEST"}
              </span>
            </button>
          </div>
        </form>
      )}

      {step !== "request" && !session && (
        <button type="button" onClick={() => onNavigate("request")} className="font-bold text-[#2448e8] underline">
          Add a client request to begin
        </button>
      )}

      {step === "review" && session && (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <div className="space-y-2 border-4 border-[#0b132b] bg-white p-4 shadow-brutal">
            <p className="font-mono text-[11px] font-black uppercase tracking-[0.12em] text-[#2448e8]">
              ORIGINAL CLIENT MESSAGE
            </p>
            <div className="border-2 border-[#0b132b] bg-[#f3f6fc] p-3.5">
              <HighlightedOriginalText
                text={session.original_request}
                selectedReq={selectedReq}
              />
            </div>
          </div>
          <div className="space-y-5">
            {/* Review Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[#0b132b] bg-white p-4 shadow-brutal">
              <div>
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
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="border-2 border-[#0b132b] bg-[#2ee59d] px-1 py-3 text-center shadow-brutal-sm sm:px-3">
                <p className="text-2xl font-black">{confirmedCount}</p>
                <p className="font-mono text-[10px] font-black uppercase">
                  Confirmed
                </p>
              </div>
              <div className="border-2 border-[#0b132b] bg-[#fff8e1] px-1 py-3 text-center shadow-brutal-sm sm:px-3">
                <p className="text-2xl font-black text-[#925f0d]">
                  {unclearCount}
                </p>
                <p className="font-mono text-[10px] font-black uppercase text-[#925f0d]">
                  Unclear
                </p>
              </div>
              <div className="border-2 border-[#0b132b] bg-[#fff1f3] px-1 py-3 text-center shadow-brutal-sm sm:px-3 missing-stripes">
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
          </div>
        </div>
      )}

      {step === "clarity" && session && (
        <div className="space-y-5">
          <div className="space-y-3.5 border-4 border-[#0b132b] bg-[#2448e8] p-5 text-white shadow-brutal">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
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
              Apply a client reply to update your brief. You can continue if you’re still waiting for answers.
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
                          setClientAnswer("");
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
                  aria-label="Client reply"
                  placeholder="Paste a reply from your client…"
                  className="w-full border-2 border-[#0b132b] bg-white p-3 text-sm text-[#0b132b]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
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
                {openQuestions.map((q) => (
                  <li key={q.id}>{q.question}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}

      {step === "scopeiq" && session && (
        previewQuestion ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end gap-3 border-4 border-[#0b132b] bg-white p-4 shadow-brutal">
              <label className="flex min-w-0 flex-1 flex-col gap-2 text-sm font-bold">
                Question to compare
                <select
                  value={previewQuestion.id}
                  disabled={busyAction}
                  onChange={(event) => {
                    setPreviewQuestionId(event.target.value);
                    setCompareOpts({ a: null, b: null });
                    onClosePreview();
                  }}
                  className="w-full border-2 border-[#0b132b] bg-white p-2"
                >
                  {previewQuestions.map((question) => (
                    <option key={question.id} value={question.id}>{question.question}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={busyAction}
                onClick={() => {
                  setCompareOpts({ a: null, b: null });
                  onRunPreview(previewQuestion.id);
                }}
                className="border-2 border-[#0b132b] bg-[#2ee59d] px-4 py-2 font-bold disabled:opacity-50"
              >
                {busyAction ? "Comparing…" : "Compare options"}
              </button>
            </div>
            {selectedPreview && (
              <ScopeIQPanel
                preview={selectedPreview}
                questionOptions={previewQuestion.options || []}
                selectedOptA={compareOpts.a}
                selectedOptB={compareOpts.b}
                onChangeCompare={(questionId, a, b) => {
                  if (busyAction) return;
                  setCompareOpts({ a, b });
                  onRunPreview(questionId, a, b);
                }}
                onClose={onClosePreview}
                onPrefillReply={previewQuestion.status === "open" ? (option) => {
                  setActiveQuestionId(previewQuestion.id);
                  setClientAnswer(option.short_summary);
                  setSelectedOptionId(option.option_id);
                  onNavigate("clarity");
                } : undefined}
              />
            )}
          </div>
        ) : (
          <p className="border-2 border-[#0b132b] bg-white p-5 shadow-brutal-sm">
            There are no scope options to compare for this request. Continue to your overall brief.
          </p>
        )
      )}

      {next && session && (
        <div className="flex justify-end border-t-2 border-[#0b132b] pt-5">
          <button
            type="button"
            onClick={() => onNavigate(next)}
            disabled={busyAction}
            className="inline-flex items-center gap-2 border-2 border-[#0b132b] bg-[#2ee59d] px-5 py-3 font-bold shadow-brutal-sm brutal-press disabled:opacity-50"
          >
            {nextLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
