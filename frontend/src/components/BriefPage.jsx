import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Copy,
  History,
  Minus,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";
import RequirementRow from "./RequirementRow.jsx";
import { formatDraftBrief, formatQuestionsForClient } from "../utils/briefFormat.js";

export default function BriefPage({
  session,
  busyAction,
  onSaveBrief,
  persistent,
  onUndo,
  onNewReview,
  onBackToDashboard,
}) {
  const [title, setTitle] = useState(session?.project_title || "");
  const [items, setItems] = useState(session?.checklist || []);
  const [newItemText, setNewItemText] = useState("");
  const [expandedReqId, setExpandedReqId] = useState(null);
  const [copiedSource, setCopiedSource] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setTitle(session?.project_title || "");
    setItems(session?.checklist || []);
  }, [session?.session_id, session?.project_title, session?.checklist]);

  if (!session) {
    return (
      <div className="page-enter mx-auto max-w-4xl px-5 py-20 text-center">
        <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white p-10">
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">
            Open a saved brief to continue.
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Review a client message first or select one of your briefs from Overview.
          </p>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="mt-6 rounded-xl bg-[var(--forest)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--forest-dark)]"
          >
            Back to briefs
          </button>
        </div>
      </div>
    );
  }

  const confirmedCount = session.requirements.filter(
    (r) => r.status === "confirmed"
  ).length;
  const openQuestions = session.questions.filter((q) => q.status === "open");
  const openCount = openQuestions.length;
  const deliverables = items.filter((i) => !i.is_acceptance_criterion);
  const acceptanceCriteria = items.filter((i) => i.is_acceptance_criterion);

  const handleToggleItem = async (id) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setItems(updated);
    await onSaveBrief(title, updated);
  };

  const handleEditText = (id, text) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, text, source: "user_edit" } : item
      )
    );
  };

  const handleRemoveItem = async (id) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    await onSaveBrief(title, updated);
  };

  const handleAddDeliverable = async (e) => {
    e.preventDefault();
    const cleaned = newItemText.trim();
    if (!cleaned) return;
    const updated = [
      ...items,
      {
        id: `chk_user_${Date.now()}`,
        text: cleaned,
        checked: false,
        category: "deliverable",
        source: "user_edit",
        is_acceptance_criterion: false,
      },
    ];
    setItems(updated);
    setNewItemText("");
    await onSaveBrief(title, updated);
  };

  const handleSaveChanges = async () => {
    const ok = await onSaveBrief(title, items, true);
    if (ok) {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    }
  };

  const handleCopy = async (text, setter) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {
      setter(false);
    }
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
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
              03 · Editable brief
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em]">
              A working draft, not a silent assumption.
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {session.can_undo && (
            <button
              type="button"
              disabled={busyAction}
              onClick={onUndo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
            >
              <Undo2 className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
              <span>Undo ({session.undo_count})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onNewReview}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New review</span>
          </button>
          <button
            type="button"
            disabled={busyAction}
            onClick={handleSaveChanges}
            title={persistent ? "Save the original request and brief to your private account" : undefined}
            className="rounded-xl bg-[var(--forest)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--forest-dark)] disabled:opacity-60"
          >
            {busyAction ? "Saving…" : savedNotice ? "Saved!" : "Save changes"}
          </button>
        </div>
      </div>

      {persistent && (
        <p className="mt-4 text-sm text-[var(--muted)]">Save changes stores this brief and the original client request in your private account.</p>
      )}

      {/* 2-Column Workspace */}
      <div className="mt-8 grid gap-6 xl:grid-cols-[.9fr_1.1fr]">
        {/* Left Column */}
        <div className="space-y-5">
          {/* Source Request Card */}
          <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Source request</h2>
              <button
                type="button"
                onClick={() => handleCopy(session.original_request, setCopiedSource)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copiedSource ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <div className="rounded-xl bg-[#f7f9f6] p-4 text-sm leading-6 text-[var(--ink)]">
              {session.original_request}
            </div>
            <p className="text-xs text-[var(--muted)]">
              Preserved exactly as submitted
            </p>
          </div>

          {/* EvidenceLock / Review Trail */}
          <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--forest)]">
                EvidenceLock
              </p>
              <h2 className="mt-1 text-base font-semibold">Review trail</h2>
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

          {/* ClarityLoop History */}
          {session.history_log?.length > 0 && (
            <div className="space-y-2.5 rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[var(--forest)]" aria-hidden="true" />
                <h2 className="text-base font-semibold">ClarityLoop history</h2>
              </div>
              <ul className="max-h-44 space-y-2 overflow-y-auto pr-1">
                {session.history_log.map((entry, idx) => (
                  <li
                    key={idx}
                    className="border-l-2 border-[var(--sage-strong)] pl-3 text-xs text-[var(--muted)]"
                  >
                    <span className="mr-1.5 font-mono text-[10px]">
                      {entry.timestamp}
                    </span>
                    <span>{entry.summary}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          {/* Editable Project Brief Card */}
          <div className="space-y-5 rounded-2xl border border-[var(--line)] bg-white p-6 card-shadow">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-[220px] flex-1">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
                  Project brief
                </p>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-transparent bg-transparent px-2 py-1 text-3xl font-semibold tracking-[-0.06em] text-[var(--ink)] hover:border-[var(--line)] focus:border-[#7eb18b] focus:bg-[#fbfcfa]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[var(--sage)] px-3 py-1 text-xs font-bold text-[var(--forest-dark)]">
                  {confirmedCount} confirmed
                </span>
                <span className="rounded-full bg-[var(--amber-soft)] px-3 py-1 text-xs font-bold text-[#925f0d]">
                  {openCount} open
                </span>
              </div>
            </div>

            {/* 2 Metric Boxes */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#f7f9f6] p-4">
                <p className="text-xs font-semibold text-[var(--muted)]">
                  Readiness
                </p>
                <p className="mt-1 text-2xl font-semibold">
                  {session.readiness.percentage}%
                </p>
              </div>
              <div className="rounded-xl bg-[#fff8e9] p-4">
                <p className="text-xs font-semibold text-[#925f0d]">
                  Next step
                </p>
                <p className="mt-1 text-base font-semibold text-[var(--ink)]">
                  {session.readiness.is_ready
                    ? "Ready for quote & handover"
                    : "Resolve open decisions"}
                </p>
              </div>
            </div>

            {/* Confirmed Deliverables */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">
                  Confirmed deliverables ({deliverables.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      formatDraftBrief({ ...session, project_title: title, checklist: items }),
                      setCopiedDraft
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--forest)] hover:underline"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copiedDraft ? "Draft copied" : "Copy draft"}</span>
                </button>
              </div>

              {deliverables.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">
                  No deliverables confirmed yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {deliverables.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[#fbfcfa] px-3 py-2"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleToggleItem(item.id)}
                        className="h-4 w-4 rounded border-[#b8c4bc] text-[var(--forest)]"
                      />
                      <input
                        type="text"
                        value={item.text}
                        onChange={(e) => handleEditText(item.id, e.target.value)}
                        className={`flex-1 bg-transparent text-sm focus:shadow-none ${
                          item.checked
                            ? "line-through text-[var(--muted)]"
                            : "text-[var(--ink)]"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        aria-label={`Remove ${item.text}`}
                        className="p-1 text-[var(--muted)] hover:text-[var(--rose)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleAddDeliverable} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  placeholder="Add a deliverable"
                  className="flex-1 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={!newItemText.trim()}
                  aria-label="Add deliverable"
                  className="rounded-xl bg-[var(--forest)] px-3.5 py-2 text-white transition hover:bg-[var(--forest-dark)] disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            {acceptanceCriteria.length > 0 && (
              <div className="space-y-2 border-t border-[var(--line)] pt-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--forest)]">
                  Acceptance criteria ({acceptanceCriteria.length})
                </h3>
                <ul className="space-y-2">
                  {acceptanceCriteria.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-2.5 rounded-xl border border-[var(--sage-strong)] bg-[var(--sage)]/60 px-3 py-2 text-sm font-medium text-[var(--forest-dark)]"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleToggleItem(item.id)}
                        className="h-4 w-4 rounded border-[var(--forest)] text-[var(--forest)]"
                      />
                      <span className="flex-1">{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {session.exclusions?.length > 0 && (
              <div className="space-y-2 border-t border-[var(--line)] pt-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--rose)]">
                  Explicitly excluded
                </h3>
                <ul className="space-y-1.5">
                  {session.exclusions.map((ex) => (
                    <li
                      key={ex.id}
                      className="flex items-center gap-2 rounded-xl border border-[#f0d0cd] bg-[var(--rose-soft)] px-3 py-2 text-xs font-medium text-[#6f2c29]"
                    >
                      <Minus className="h-3.5 w-3.5 text-[var(--rose)]" aria-hidden="true" />
                      <span>{ex.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Still to be confirmed / Questions for the client */}
          <div className="space-y-3 rounded-2xl border border-[#f0d89f] bg-[#fff8e9] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#925f0d]">
                  Still to be confirmed
                </p>
                <h3 className="mt-1 text-base font-semibold text-[var(--ink)]">
                  Questions for the client
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleCopy(formatQuestionsForClient(session), setCopiedQuestions)
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7c982] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copiedQuestions ? "Questions copied" : "Copy questions"}</span>
              </button>
            </div>

            {openQuestions.length === 0 && session.open_decisions.length === 0 ? (
              <p className="text-sm text-[var(--forest-dark)]">
                All tracked decisions are confirmed!
              </p>
            ) : (
              <ol className="list-decimal space-y-1.5 pl-5 text-sm text-[var(--ink)]">
                {openQuestions.map((q) => (
                  <li key={q.id}>{q.question}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
