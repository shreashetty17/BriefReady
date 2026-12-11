import React, { useState } from "react";
import {
  CheckCircle2,
  AlertCircle,
  Copy,
  Plus,
  Trash2,
  Undo2,
  ArrowLeft,
  Save,
  History,
  Minus,
} from "lucide-react";
import { supabase } from "../supabase.js";
import { formatDraftBrief } from "../utils/briefFormat.js";

export default function BriefStage({
  session,
  onSaveBrief,
  onUndo,
  onBackToReview,
  busyAction,
  user,
}) {
  const [title, setTitle] = useState(session.project_title);
  const [items, setItems] = useState(session.checklist);
  const [newItemText, setNewItemText] = useState("");
  const [newIsAcceptance, setNewIsAcceptance] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [savingCopy, setSavingCopy] = useState(false);

  React.useEffect(() => {
    setTitle(session.project_title);
    setItems(session.checklist);
  }, [session.project_title, session.checklist]);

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

  const handleAddItem = async (e) => {
    e.preventDefault();
    const cleaned = newItemText.trim();
    if (!cleaned) return;
    const newItem = {
      id: `chk_user_${Date.now()}`,
      text: cleaned,
      checked: false,
      category: newIsAcceptance ? "completion" : "deliverable",
      source: "user_edit",
      is_acceptance_criterion: newIsAcceptance,
    };
    const updated = [...items, newItem];
    setItems(updated);
    setNewItemText("");
    setNewIsAcceptance(false);
    await onSaveBrief(title, updated);
  };

  const handleSaveAll = async () => {
    const ok = await onSaveBrief(title, items);
    if (ok) {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    }
  };

  const handleCopyBrief = async () => {
    const previewSession = {
      ...session,
      project_title: title,
      checklist: items,
    };
    try {
      await navigator.clipboard.writeText(formatDraftBrief(previewSession));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const saveCopy = async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setCopyStatus("Enter a project title before saving.");
      return;
    }
    setSavingCopy(true);
    setCopyStatus("");
    try {
      const { error } = await supabase.from("saved_briefs").upsert({
        id: session.session_id,
        user_id: user.id,
        title: cleanTitle,
        brief_text: formatDraftBrief({ ...session, project_title: cleanTitle, checklist: items }),
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      setCopyStatus("Saved to your account.");
    } catch (failure) {
      setCopyStatus(failure.message || "Could not save this copy.");
    } finally {
      setSavingCopy(false);
    }
  };

  const deliverables = items.filter((i) => !i.is_acceptance_criterion);
  const acceptanceCriteria = items.filter((i) => i.is_acceptance_criterion);

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-10 space-y-6 page-enter">
      {user && (
        <div className="rounded-xl border border-[var(--line)] bg-white p-4 text-sm">
          <button onClick={saveCopy} disabled={savingCopy} className="font-semibold text-[var(--forest)] underline">
            {savingCopy ? "Saving…" : "Save a copy to my account"}
          </button>
          <p className="mt-1 text-[var(--muted)]">Stores the generated brief and checklist. Review them for confidential details before saving.</p>
          {copyStatus && <p role="status" className="mt-1">{copyStatus}</p>}
        </div>
      )}
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
            03 Brief · Editable Draft &amp; Handover Checklist
          </p>
          <h1 className="text-2xl font-semibold tracking-[-0.04em] text-[var(--ink)] sm:text-3xl">
            Project Brief Draft
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToReview}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
            <span>Back to Review</span>
          </button>

          {session.can_undo && (
            <button
              type="button"
              disabled={busyAction}
              onClick={onUndo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
            >
              <Undo2 className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
              <span>Undo ({session.undo_count})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--forest)] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-[#25624a]/15 transition hover:-translate-y-0.5 hover:bg-[var(--forest-dark)]"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copied ? "Copied Draft Brief!" : "Copy Draft Brief"}</span>
          </button>
        </div>
      </div>

      {/* Readiness Indicator Card */}
      <section
        aria-label="Brief readiness indicator"
        className={`rounded-2xl border p-5 space-y-3 card-shadow ${
          session.readiness.is_ready
            ? "border-[var(--sage-strong)] bg-[var(--sage)]/60"
            : "border-[#f2dcae] bg-[var(--amber-soft)]/70"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {session.readiness.is_ready ? (
              <CheckCircle2 className="h-5 w-5 text-[var(--forest)]" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-5 w-5 text-[#a56d13]" aria-hidden="true" />
            )}
            <h2 className="text-lg font-semibold tracking-[-0.03em] text-[var(--ink)]">
              {session.readiness.is_ready
                ? "Ready for quote & handover"
                : "Not yet ready — open decisions remain"}
            </h2>
          </div>
          <span className="font-mono text-xs font-semibold text-[var(--ink)]">
            {session.readiness.resolved_count} / {session.readiness.total_count} fields resolved ({session.readiness.percentage}%)
          </span>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e3eae1]">
          <div
            className={`h-full rounded-full transition-all ${
              session.readiness.is_ready ? "bg-[var(--forest)]" : "bg-[var(--amber)]"
            }`}
            style={{ width: `${session.readiness.percentage}%` }}
          />
        </div>

        {session.readiness.blocking_reasons.length > 0 && (
          <div className="space-y-1 text-xs text-[#7b500b]">
            <p className="font-semibold">
              Critical decisions blocking ready-for-review status:
            </p>
            <ul className="list-disc space-y-0.5 pl-5">
              {session.readiness.blocking_reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Editable Brief & Acceptance Criteria */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6 card-shadow space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--line)] pb-4">
            <div className="min-w-[220px] flex-1 space-y-1.5">
              <label
                htmlFor="brief-title-input"
                className="block text-xs font-bold uppercase tracking-[0.14em] text-[var(--forest)]"
              >
                Project Title
              </label>
              <input
                id="brief-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[#fbfcfa] px-3.5 py-2 text-lg font-semibold tracking-[-0.02em] text-[var(--ink)]"
              />
            </div>

            <button
              type="button"
              disabled={busyAction}
              onClick={handleSaveAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
            >
              <Save className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
              <span>{savedNotice ? "Saved!" : "Save edits"}</span>
            </button>
          </div>

          {/* Deliverables */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
              Deliverables Checklist ({deliverables.length})
            </h3>
            {deliverables.length === 0 ? (
              <p className="text-sm italic text-[var(--muted)]">
                No confirmed deliverables yet. Record client answers or add items below.
              </p>
            ) : (
              <ul className="space-y-2">
                {deliverables.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-2.5 rounded-xl border border-[#e3e9e1] bg-[#fbfcfa] px-3.5 py-2.5"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => handleToggleItem(item.id)}
                      aria-label={`Mark "${item.text}" completed`}
                      className="h-4 w-4 rounded border-[#b8c4bc] text-[var(--forest)]"
                    />
                    <input
                      type="text"
                      value={item.text}
                      onChange={(e) => handleEditText(item.id, e.target.value)}
                      onBlur={handleSaveAll}
                      className={`flex-1 bg-transparent text-sm font-medium focus:shadow-none ${
                        item.checked ? "line-through text-[var(--muted)]" : "text-[var(--ink)]"
                      }`}
                    />
                    <span className="rounded-lg border border-[var(--line)] bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--muted)]">
                      {item.source.replace("_", " ")}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Remove ${item.text}`}
                      className="p-1 text-[var(--muted)] transition hover:text-[var(--rose)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Acceptance Criteria */}
          <div className="space-y-2.5 border-t border-[var(--line)] pt-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--forest)]">
              Acceptance Criteria ({acceptanceCriteria.length})
            </h3>
            {acceptanceCriteria.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">
                Completion criteria not confirmed yet — once answered (e.g. “A test order reaches the owner”), it becomes checkable here.
              </p>
            ) : (
              <ul className="space-y-2">
                {acceptanceCriteria.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-2.5 rounded-xl border border-[var(--sage-strong)] bg-[var(--sage)]/60 px-3.5 py-2.5"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => handleToggleItem(item.id)}
                      aria-label={`Check acceptance criterion "${item.text}"`}
                      className="h-4 w-4 rounded border-[var(--forest)] text-[var(--forest)]"
                    />
                    <input
                      type="text"
                      value={item.text}
                      onChange={(e) => handleEditText(item.id, e.target.value)}
                      onBlur={handleSaveAll}
                      className="flex-1 bg-transparent text-sm font-semibold text-[var(--forest-dark)] focus:shadow-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Remove ${item.text}`}
                      className="p-1 text-[var(--muted)] transition hover:text-[var(--rose)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Add custom checklist item */}
          <form onSubmit={handleAddItem} className="space-y-2.5 border-t border-[var(--line)] pt-4">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                placeholder="Add deliverable or acceptance criterion..."
                className="min-w-[200px] flex-1 rounded-xl border border-[var(--line)] bg-[#fbfcfa] px-3.5 py-2 text-sm text-[var(--ink)]"
              />
              <button
                type="submit"
                disabled={!newItemText.trim()}
                className="inline-flex items-center gap-1 rounded-xl bg-[var(--forest)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--forest-dark)] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--muted)]">
              <input
                type="checkbox"
                checked={newIsAcceptance}
                onChange={(e) => setNewIsAcceptance(e.target.checked)}
                className="rounded border-[#b8c4bc] text-[var(--forest)]"
              />
              <span>Add as handover acceptance criterion</span>
            </label>
          </form>
        </section>

        {/* Right: Open Decisions, Exclusions, & Change History */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Open decisions */}
          <div className="rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow space-y-3">
            <h3 className="text-lg font-semibold tracking-[-0.03em] text-[var(--ink)]">
              Open Decisions
            </h3>
            {session.open_decisions.length === 0 ? (
              <p className="text-sm font-medium text-[var(--forest)]">
                All tracked fields are confirmed!
              </p>
            ) : (
              <ul className="space-y-2">
                {session.open_decisions.map((od) => (
                  <li
                    key={od.field_key}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#e3e9e1] bg-[#fbfcfa] px-3.5 py-2.5 text-xs sm:text-sm"
                  >
                    <span className="font-semibold text-[var(--ink)]">{od.label}</span>
                    <span className="rounded-full border border-[#f2dcae] bg-[var(--amber-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[#925f0d]">
                      {od.note}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-[11px] text-[var(--muted)]">
              You can copy this draft brief anytime — unresolved fields stay clearly marked “To be confirmed”.
            </p>
          </div>

          {/* Explicit exclusions */}
          {session.exclusions.length > 0 && (
            <div className="rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow space-y-2.5">
              <h3 className="text-lg font-semibold tracking-[-0.03em] text-[var(--ink)]">
                Explicitly Excluded
              </h3>
              <ul className="space-y-2">
                {session.exclusions.map((ex) => (
                  <li
                    key={ex.id}
                    className="flex items-start gap-2 rounded-xl border border-[#f0d0cd] bg-[var(--rose-soft)] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#6f2c29]"
                  >
                    <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--rose)]" aria-hidden="true" />
                    <span>{ex.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Change log */}
          <div className="rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow space-y-2.5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[var(--forest)]" aria-hidden="true" />
              <h3 className="text-lg font-semibold tracking-[-0.03em] text-[var(--ink)]">
                ClarityLoop History
              </h3>
            </div>
            <ul className="max-h-[200px] space-y-2 overflow-y-auto pr-1">
              {session.history_log.map((entry, i) => (
                <li
                  key={i}
                  className="border-l-2 border-[var(--sage-strong)] pl-3 py-0.5 text-xs text-[var(--muted)]"
                >
                  <span className="mr-1.5 font-mono text-[10px] text-[#88948d]">
                    {entry.timestamp}
                  </span>
                  <span>{entry.summary}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
