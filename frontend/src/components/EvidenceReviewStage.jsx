import React, { useState } from "react";
import {
  Check,
  AlertTriangle,
  HelpCircle,
  GitCompare,
  Copy,
  Undo2,
  Send,
  ArrowRight,
  Quote,
  Flag,
} from "lucide-react";
import ScopeIQPanel from "./ScopeIQPanel.jsx";
import { formatDraftBrief, formatQuestionsForClient } from "../utils/briefFormat.js";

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
    badgeClass: "bg-[#eef1ec] text-[var(--muted)] border-[var(--line)]",
    iconBoxClass: "bg-[#eef1ec] text-[var(--muted)]",
  },
};

const FLAG_LABELS = {
  vague_term: "Vague term",
  negation: "Negative constraint kept",
  contradiction: "Contradiction flagged",
  unverified_quote: "Quote unverified — downgraded",
  method_undecided: "Method undecided",
};

function HighlightedOriginalText({ text, selectedReq }) {
  if (
    !selectedReq ||
    selectedReq.quote_start == null ||
    selectedReq.quote_end == null ||
    selectedReq.quote_start < 0 ||
    selectedReq.quote_end > text.length
  ) {
    return (
      <p className="whitespace-pre-wrap text-sm sm:text-base leading-7 text-[var(--ink)]">
        {text}
      </p>
    );
  }

  const before = text.slice(0, selectedReq.quote_start);
  const match = text.slice(selectedReq.quote_start, selectedReq.quote_end);
  const after = text.slice(selectedReq.quote_end);

  return (
    <p className="whitespace-pre-wrap text-sm sm:text-base leading-7 text-[var(--ink)]">
      {before}
      <mark className="rounded-md border border-[var(--sage-strong)] bg-[#cde4d4] px-1.5 py-0.5 font-semibold text-[var(--forest-dark)]">
        {match}
      </mark>
      {after}
    </p>
  );
}

export default function EvidenceReviewStage({
  session,
  preview,
  onRunPreview,
  onClosePreview,
  onClarify,
  onUndo,
  onGoToBrief,
  busyAction,
  actionError,
}) {
  const [selectedReqId, setSelectedReqId] = useState(
    session.requirements[0]?.id || null
  );
  const [activeQuestionId, setActiveQuestionId] = useState(null);
  const [clientAnswer, setClientAnswer] = useState("");
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [compareOpts, setCompareOpts] = useState({ a: null, b: null });
  const [copiedBanner, setCopiedBanner] = useState("");

  const openQuestions = session.questions.filter((q) => q.status === "open");
  const currentQuestion =
    openQuestions.find((q) => q.id === activeQuestionId) || openQuestions[0] || null;

  const selectedReq =
    session.requirements.find((r) => r.id === selectedReqId) || null;

  const confirmedCount = session.requirements.filter((r) => r.status === "confirmed").length;
  const unclearCount = session.requirements.filter((r) => r.status === "unclear").length;
  const missingCount = session.requirements.filter((r) => r.status === "missing").length;

  const handleCopy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBanner(label);
      setTimeout(() => setCopiedBanner(""), 2200);
    } catch {
      setCopiedBanner("Clipboard unavailable — copy manually");
      setTimeout(() => setCopiedBanner(""), 2500);
    }
  };

  const handleOpenPreview = (q, optA = null, optB = null) => {
    setActiveQuestionId(q.id);
    setCompareOpts({ a: optA, b: optB });
    onRunPreview(q.id, optA, optB);
  };

  const handlePrefillReply = (option) => {
    setClientAnswer(option.short_summary);
    setSelectedOptionId(option.id);
  };

  const handleSubmitClarify = async (e) => {
    e.preventDefault();
    if (!currentQuestion || !clientAnswer.trim()) return;
    const ok = await onClarify(currentQuestion.id, clientAnswer.trim(), selectedOptionId);
    if (ok) {
      setClientAnswer("");
      setSelectedOptionId(null);
      setActiveQuestionId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-10 space-y-6 page-enter">
      {/* Header + 3 Classification Pills */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
            02 Review · EvidenceLock &amp; ScopeIQ
          </p>
          <h1 className="text-2xl font-semibold tracking-[-0.04em] text-[var(--ink)] sm:text-3xl">
            {session.project_title} · Requirement review
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2" aria-label="Classification summary">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sage-strong)] bg-[var(--sage)] px-3.5 py-1.5 text-xs font-bold text-[var(--forest-dark)]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{confirmedCount} Confirmed</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f2dcae] bg-[var(--amber-soft)] px-3.5 py-1.5 text-xs font-bold text-[#925f0d]">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{unclearCount} Unclear</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-xs font-bold text-[var(--muted)]">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{missingCount} Missing</span>
          </span>
        </div>
      </section>

      {/* Safety / Contradiction / EvidenceLock Warnings */}
      {session.warnings.length > 0 && (
        <div
          role="status"
          className="rounded-2xl border border-[#f2dcae] bg-[var(--amber-soft)] px-4 py-3.5 space-y-1 text-xs sm:text-sm text-[#7b500b]"
        >
          {session.warnings.map((w, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#a56d13]" aria-hidden="true" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-2xl border border-[#e8c1be] bg-[var(--rose-soft)] px-4 py-3 text-sm text-[#7f2d29]"
        >
          {actionError}
        </div>
      )}

      {/* Two-Column EvidenceLock Split View */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Original Client Request */}
        <section
          aria-label="Original client request"
          className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6 card-shadow space-y-4"
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
              <h2 className="text-lg font-semibold tracking-[-0.03em] text-[var(--ink)]">
                Original client request
              </h2>
              <span className="rounded-full bg-[#eef2ec] px-2.5 py-1 font-mono text-[10px] font-semibold text-[var(--muted)]">
                {session.ai_provider_used}
              </span>
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[#f8faf6] p-4">
              <HighlightedOriginalText
                text={session.original_request}
                selectedReq={selectedReq}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#dce8dc] bg-[#f0f7ee] p-3.5 text-xs text-[#38463e] space-y-1">
            {selectedReq ? (
              <>
                <div className="flex items-center gap-1.5 font-semibold text-[var(--forest-dark)]">
                  <Quote className="h-3.5 w-3.5 text-[var(--forest)]" aria-hidden="true" />
                  <span>Selected evidence: {selectedReq.statement}</span>
                </div>
                <p>
                  {selectedReq.quote
                    ? `Source (${selectedReq.source.replace("_", " ")}): "${selectedReq.quote}"`
                    : "No quote available in original request."}
                </p>
                {selectedReq.reason && (
                  <p className="text-[var(--muted)]">{selectedReq.reason}</p>
                )}
              </>
            ) : (
              <p>Select any item on the right to highlight its source phrase.</p>
            )}
          </div>
        </section>

        {/* Right: Requirement Review */}
        <section
          aria-label="Requirement review"
          className="lg:col-span-7 rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6 card-shadow space-y-3.5"
        >
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <h2 className="text-lg font-semibold tracking-[-0.03em] text-[var(--ink)]">
              Requirement review
            </h2>
            <span className="text-xs font-medium text-[var(--muted)]">
              Click an item to highlight its quote
            </span>
          </div>

          <div className="max-h-[390px] space-y-2.5 overflow-y-auto pr-1">
            {session.requirements.map((req) => {
              const meta = STATUS_META[req.status] || STATUS_META.unclear;
              const Icon = meta.icon;
              const isSelected = req.id === selectedReqId;

              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedReqId(req.id)}
                  className={`w-full rounded-xl border px-3.5 py-3 text-left transition ${
                    isSelected
                      ? "border-[var(--forest)] bg-[#f7faf6] ring-2 ring-[#25624a]/15"
                      : "border-[#e3e9e1] bg-white hover:border-[#afcbb1]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.iconBoxClass}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <span className="text-sm font-semibold text-[var(--ink)]">
                          {req.statement}
                        </span>
                        <span
                          className={`ml-2 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                    </div>

                    {req.quote ? (
                      <span className="max-w-[240px] truncate rounded-lg border border-[var(--sage-strong)] bg-[var(--sage)]/70 px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--forest-dark)]">
                        “{req.quote}”
                      </span>
                    ) : (
                      <span className="text-[11px] italic text-[var(--muted)]">
                        No quote available
                      </span>
                    )}
                  </div>

                  {(req.flags.length > 0 || req.source === "client_clarification") && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-10">
                      {req.source === "client_clarification" && (
                        <span className="inline-flex items-center rounded-full border border-[var(--sage-strong)] bg-[var(--sage)] px-2 py-0.5 text-[11px] font-semibold text-[var(--forest-dark)]">
                          Source: client clarification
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
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* ScopeIQ Side-by-Side Preview */}
      {preview && (
        <ScopeIQPanel
          preview={preview}
          questionOptions={
            session.questions.find((q) => q.id === preview.question_id)?.options || []
          }
          selectedOptA={compareOpts.a}
          selectedOptB={compareOpts.b}
          onChangeCompare={(qid, a, b) => {
            setCompareOpts({ a, b });
            onRunPreview(qid, a, b);
          }}
          onClose={onClosePreview}
          onPrefillReply={handlePrefillReply}
        />
      )}

      {/* Priority Questions & ClarityLoop */}
      <section className="rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6 card-shadow space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--forest)]">
              ClarityLoop · Priority Questions &amp; Client Reply
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
              {currentQuestion
                ? "Next question · High impact"
                : "All priority questions resolved"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {session.can_undo && (
              <button
                type="button"
                disabled={busyAction}
                onClick={onUndo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
              >
                <Undo2 className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
                <span>Undo last change ({session.undo_count})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                handleCopy(formatQuestionsForClient(session), "Copied client questions!")
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
            >
              <Copy className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
              <span>Copy questions</span>
            </button>
          </div>
        </div>

        {copiedBanner && (
          <div className="rounded-xl border border-[var(--sage-strong)] bg-[var(--sage)] px-3.5 py-2 text-xs font-semibold text-[var(--forest-dark)]">
            {copiedBanner}
          </div>
        )}

        {currentQuestion ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Ranked Open Questions Selector */}
            <div className="lg:col-span-5 space-y-2.5">
              <p className="text-xs font-semibold text-[var(--muted)]">
                Ranked by criticality &amp; unlocked dependencies ({openQuestions.length} open)
              </p>
              <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
                {openQuestions.map((q, idx) => {
                  const isActive = q.id === currentQuestion.id;
                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-3 transition ${
                        isActive
                          ? "border-[var(--forest)] bg-[#f4f8f3] shadow-sm"
                          : "border-[#e3e9e1] bg-[#fbfcfa] hover:border-[#afcbb1]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveQuestionId(q.id);
                            setSelectedOptionId(null);
                          }}
                          className="flex-1 text-left text-xs sm:text-sm font-semibold text-[var(--ink)]"
                        >
                          <span className="mr-1.5 font-mono text-[var(--forest)]">
                            {idx + 1}.
                          </span>
                          {q.question}
                        </button>
                        {q.has_preview && (
                          <button
                            type="button"
                            onClick={() => handleOpenPreview(q)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--sage)] px-2.5 py-1 text-[11px] font-bold text-[var(--forest)] transition hover:bg-[var(--forest)] hover:text-white"
                          >
                            <GitCompare className="h-3 w-3" aria-hidden="true" />
                            <span>What-If</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Question Answer Form */}
            <form
              onSubmit={handleSubmitClarify}
              className="lg:col-span-7 rounded-2xl border border-[#dce8dc] bg-[#f8faf6] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--forest)]">
                    Selected Question · Criticality {currentQuestion.criticality}
                  </span>
                  <h3 className="text-lg font-semibold tracking-[-0.02em] text-[var(--ink)]">
                    {currentQuestion.question}
                  </h3>
                </div>
                {currentQuestion.has_preview && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => handleOpenPreview(currentQuestion)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--sage-strong)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--forest)] transition hover:bg-[var(--sage)]"
                  >
                    <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Preview What-If (ScopeIQ)</span>
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="client-answer-input"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Client answer (only reviewed answers change the brief)
                </label>
                <input
                  id="client-answer-input"
                  type="text"
                  value={clientAnswer}
                  onChange={(e) => {
                    setClientAnswer(e.target.value);
                    setSelectedOptionId(null);
                  }}
                  placeholder={
                    currentQuestion.id === "ordering"
                      ? 'e.g. "No online payments. Just a form."'
                      : currentQuestion.id === "completion"
                      ? 'e.g. "A test order reaches the owner"'
                      : "Type the answer received from your client..."
                  }
                  className="w-full rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm text-[var(--ink)]"
                />

                {currentQuestion.id === "ordering" && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-medium text-[var(--muted)]">
                      Example replies:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setClientAnswer("No online payments. Just a form.");
                        setSelectedOptionId("order_form");
                      }}
                      className="rounded-lg border border-[var(--line)] bg-white px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] hover:border-[var(--forest)] hover:bg-[var(--sage)]"
                    >
                      “No online payments. Just a form.”
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setClientAnswer("Customers should pay online at checkout.");
                        setSelectedOptionId("online_checkout");
                      }}
                      className="rounded-lg border border-[var(--line)] bg-white px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] hover:border-[var(--forest)] hover:bg-[var(--sage)]"
                    >
                      “Pay online at checkout.”
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs text-[var(--muted)]">
                  Previous state is preserved automatically for undo.
                </span>
                <button
                  type="submit"
                  disabled={busyAction || !clientAnswer.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--forest)] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-[var(--forest-dark)] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Record answer</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <p className="text-sm text-[var(--muted)]">
            All tracked priority questions have been answered. Proceed to the editable brief to
            review deliverables and copy your draft.
          </p>
        )}
      </section>

      {/* Bottom Draft Summary Strip */}
      <section className="grid grid-cols-1 items-center gap-5 rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6 card-shadow md:grid-cols-12">
        <div className="md:col-span-5 space-y-1.5">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--forest)]">
            Editable brief preview ({session.checklist.length} items)
          </h3>
          <ul className="space-y-1 text-sm text-[var(--ink)]">
            {session.checklist.slice(0, 3).map((item) => (
              <li key={item.id} className="truncate font-medium">
                {item.checked ? "☑" : "☐"} {item.text}
              </li>
            ))}
            {session.checklist.length > 3 && (
              <li className="text-xs text-[var(--muted)]">
                +{session.checklist.length - 3} more in Editable Brief
              </li>
            )}
          </ul>
        </div>

        <div className="md:col-span-4 space-y-1.5">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
            Open decisions ({session.open_decisions.length})
          </h3>
          <p className="text-xs leading-5 text-[var(--muted)]">
            {session.open_decisions.length === 0
              ? "All tracked decisions confirmed."
              : `${session.open_decisions.map((d) => d.label).join(", ")}: To be confirmed`}
          </p>
        </div>

        <div className="md:col-span-3 flex flex-wrap gap-2 md:justify-end">
          <button
            type="button"
            onClick={() =>
              handleCopy(formatDraftBrief(session), "Copied draft brief!")
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
          >
            <Copy className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
            <span>Copy draft brief</span>
          </button>
          <button
            type="button"
            onClick={onGoToBrief}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--forest)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--forest-dark)]"
          >
            <span>Edit Brief</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
