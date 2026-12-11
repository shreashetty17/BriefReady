import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Copy, GitCompare, Undo2 } from "lucide-react";
import ScopeIQPanel from "./ScopeIQPanel.jsx";
import { formatQuestionsForClient } from "../utils/briefFormat.js";

export default function ClarityPage({
  session,
  preview,
  busyAction,
  actionError,
  onRunPreview,
  onClosePreview,
  onClarify,
  onUndo,
  onSaveAndOpen,
  onBackToReview,
}) {
  const [activeQuestionId, setActiveQuestionId] = useState(null);
  const [clientAnswer, setClientAnswer] = useState("");
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [compareOpts, setCompareOpts] = useState({ a: null, b: null });
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const replyInput = useRef(null);

  const openQuestions = (session?.questions || []).filter((q) => q.status === "open");
  const currentQuestion =
    openQuestions.find((q) => q.id === activeQuestionId) || openQuestions[0] || null;

  const previewQuestion =
    openQuestions.find((q) => q.has_preview) ||
    (session?.questions || []).find((q) => q.has_preview) ||
    null;

  // Automatically load ScopeIQ preview when a session has a previewable decision
  useEffect(() => {
    if (session && previewQuestion && !preview && !busyAction) {
      onRunPreview(previewQuestion.id);
    }
  }, [session?.session_id, previewQuestion?.id]);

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

  return (
    <div className="page-enter mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--line)] pb-8">
        <div className="space-y-2">
          <button type="button" onClick={onBackToReview} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to review
          </button>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--forest)]">03 · ClarityLoop</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Client clarifications</h1>
          <p className="text-base text-[var(--muted)]">{session.project_title}</p>
        </div>
        <button
          type="button"
          disabled={busyAction}
          onClick={onSaveAndOpen}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--forest)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--forest-dark)] disabled:opacity-60"
        >
          Save &amp; open brief
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>
      {actionError && (
        <p role="alert" className="mt-5 rounded-xl border border-[#f0c7c3] bg-[var(--rose-soft)] p-4 text-sm text-[#984640]">{actionError}</p>
      )}
      <div className="mt-8 space-y-8">
        {/* 03 · ClarityLoop */}
        <div className="space-y-5 rounded-2xl border border-[#cfe3d0] bg-[#f1f8ef] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Record the client’s actual answer</h2>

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
            Pick a question and enter the client’s reply. Applying it updates the current brief.
          </p>

          {currentQuestion ? (
            <form onSubmit={handleSubmitClarify} className="space-y-3">
              {openQuestions.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {openQuestions.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      aria-pressed={q.id === currentQuestion.id}
                      onClick={() => {
                        setClientAnswer("");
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
                ref={replyInput}
                aria-label="Client reply"
                rows={4}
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

                <div className="flex flex-wrap items-center gap-2">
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
              replyInput.current?.focus();
              setClientAnswer(opt.short_summary);
              setSelectedOptionId(opt.option_id);
            }}
          />
        )}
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
  );
}
