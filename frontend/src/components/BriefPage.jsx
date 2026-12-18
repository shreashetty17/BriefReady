import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Copy,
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
  onBackToScope,
  onSaveBrief,
  onApproval,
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
  const [clientFeedback, setClientFeedback] = useState("");
  const [approvalNotice, setApprovalNotice] = useState("");

  useEffect(() => {
    setTitle(session?.project_title || "");
    setItems(session?.checklist || []);
  }, [session?.session_id, session?.project_title, session?.checklist]);

  if (!session) {
    return (
      <div className="page-enter mx-auto max-w-4xl px-5 py-20 text-center">
        <div className="border-4 border-dashed border-[#0b132b] bg-white p-10 shadow-brutal-lg">
          <h1 className="text-2xl font-black uppercase tracking-tight">
            Open a saved brief to continue.
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Review a client message first or select one of your briefs from Overview.
          </p>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="mt-6 border-2 border-[#0b132b] bg-[#2ee59d] px-5 py-3 font-mono text-xs font-black uppercase tracking-[0.1em] text-[#0b132b] shadow-brutal-sm brutal-press"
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
    const ok = await onSaveBrief(title, items);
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

  const handleShareDraft = async () => {
    const ok = await onApproval("share");
    if (!ok) return;
    await handleCopy(formatDraftBrief({ ...session, project_title: title, checklist: items }), setCopiedDraft);
    setApprovalNotice("Draft copied. Send it to your client, then record their response here.");
  };

  const recordClientAction = async (action) => {
    const ok = await onApproval(action, clientFeedback);
    if (ok) {
      setClientFeedback("");
      setApprovalNotice(action === "approve" ? "Approval recorded. This version is now preserved." : "Change request recorded.");
    }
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
          <button type="button" onClick={onBackToScope} className="ml-4 text-xs font-bold text-[#2448e8] underline">
            Back to ScopeIQ
          </button>
          <div>
            <span className="inline-block border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-0.5 font-mono text-[10px] font-black uppercase tracking-[0.14em]">
              Step 5 of 5
            </span>
            <h1 className="mt-2 text-2xl font-black uppercase tracking-[-0.03em] sm:text-3xl">
              Overall brief
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {session.can_undo && (
            <button
              type="button"
              disabled={busyAction}
              onClick={onUndo}
              className="inline-flex items-center gap-1.5 border-2 border-[#0b132b] bg-white px-3.5 py-2.5 font-mono text-xs font-black uppercase shadow-brutal-sm brutal-press"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              <span>Undo ({session.undo_count})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onNewReview}
            className="inline-flex items-center gap-1.5 border-2 border-[#0b132b] bg-white px-4 py-2.5 font-mono text-xs font-black uppercase shadow-brutal-sm brutal-press"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New review</span>
          </button>
          <button
            type="button"
            disabled={busyAction}
            onClick={handleSaveChanges}
            className="border-2 border-[#0b132b] bg-[#0b132b] px-4 py-2.5 font-mono text-xs font-black uppercase text-[#2ee59d] shadow-brutal-sm brutal-press disabled:opacity-60"
          >
            {busyAction ? "Savingâ€¦" : savedNotice ? "Saved!" : "Save changes"}
          </button>
        </div>
      </div>

      {/* 2-Column Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        {/* Left Column */}
        <div className="space-y-5">
          {/* Source Request Card */}
          <div className="space-y-3 border-4 border-[#0b132b] bg-white p-5 shadow-brutal">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0b132b] pb-2.5">
              <h2 className="font-mono text-xs font-black uppercase tracking-[0.1em]">
                Source request
              </h2>
              <button
                type="button"
                onClick={() =>
                  handleCopy(session.original_request, setCopiedSource)
                }
                className="inline-flex items-center gap-1 border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-1 font-mono text-[10px] font-black uppercase"
              >
                <Copy className="h-3 w-3" aria-hidden="true" />
                <span>{copiedSource ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <div className="border-2 border-[#0b132b] bg-[#f3f6fc] p-4 text-sm leading-6 text-[#0b132b]">
              {session.original_request}
            </div>
            <p className="font-mono text-[10px] font-bold uppercase text-[#475569]">
              Preserved exactly as submitted
            </p>
          </div>

          {/* EvidenceLock / Review Trail */}
          <div className="space-y-3 border-4 border-[#0b132b] bg-white p-5 shadow-brutal">
            <div className="border-b-2 border-[#0b132b] pb-2.5">
              <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-[#2448e8]">
                EvidenceLock
              </p>
              <h2 className="mt-0.5 text-base font-black uppercase">
                Review trail
              </h2>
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

        {/* Right Column */}
        <div className="space-y-5">
          {/* Editable Project Brief Card */}
          <div className="space-y-5 border-4 border-[#0b132b] bg-white p-6 shadow-brutal-lg">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-[220px] flex-1">
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-[#2448e8]">
                  Project brief
                </p>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleSaveChanges}
                  disabled={session.approval_status !== "draft"}
                  className="mt-2 w-full border-2 border-transparent bg-transparent px-2 py-1 text-3xl font-black uppercase tracking-[-0.04em] text-[#0b132b] hover:border-[#0b132b] focus:border-[#0b132b] focus:bg-[#f3f6fc]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="border-2 border-[#0b132b] bg-[#2ee59d] px-3 py-1 font-mono text-xs font-black uppercase">
                  {confirmedCount} confirmed
                </span>
                <span className="border-2 border-[#0b132b] bg-[#fff8e1] px-3 py-1 font-mono text-xs font-black uppercase text-[#925f0d]">
                  {openCount} open
                </span>
              </div>
            </div>

            {/* 2 Metric Boxes */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="border-2 border-[#0b132b] bg-[#f3f6fc] p-4">
                <p className="font-mono text-[10px] font-black uppercase text-[#475569]">
                  Quote readiness
                </p>
                <p className="mt-1 text-3xl font-black">
                  {session.readiness.percentage}%
                </p>
                <p className="mt-1 text-xs font-bold uppercase text-[#475569]">
                  {session.readiness.is_ready ? "Ready to quote" : `Not ready to quote · ${openCount} decisions open`}
                </p>
              </div>
              <div className="border-2 border-[#0b132b] bg-[#2ee59d] p-4">
                <p className="font-mono text-[10px] font-black uppercase text-[#0b132b]">
                  Next step
                </p>
                <p className="mt-1 text-base font-black uppercase text-[#0b132b]">
                  {session.readiness.is_ready
                    ? "Ready for quote & handover"
                    : "Resolve open decisions"}
                </p>
              </div>
            </div>

            {/* Confirmed Deliverables */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0b132b] pb-2">
                <h3 className="font-mono text-xs font-black uppercase">
                  Confirmed deliverables ({deliverables.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      formatDraftBrief({
                        ...session,
                        project_title: title,
                        checklist: items,
                      }),
                      setCopiedDraft
                    )
                  }
                  className="inline-flex items-center gap-1 border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-1 font-mono text-[10px] font-black uppercase"
                >
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>{copiedDraft ? "Draft copied" : "Copy draft"}</span>
                </button>
              </div>

              {deliverables.length === 0 ? (
                <p className="text-sm text-[#475569]">
                  No deliverables confirmed yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {deliverables.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-2.5 border-2 border-[#0b132b] bg-[#f3f6fc] px-3 py-2"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleToggleItem(item.id)}
                        disabled={session.approval_status !== "draft"}
                        className="h-4 w-4 accent-[#0b132b]"
                      />
                      <input
                        type="text"
                        value={item.text}
                        onChange={(e) => handleEditText(item.id, e.target.value)}
                        onBlur={handleSaveChanges}
                        disabled={session.approval_status !== "draft"}
                        className={`flex-1 bg-transparent text-sm font-medium focus:shadow-none ${
                          item.checked
                            ? "line-through text-[#475569]"
                            : "text-[#0b132b]"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={session.approval_status !== "draft"}
                        aria-label={`Remove ${item.text}`}
                        className="p-1 text-[#475569] hover:text-[#ff3b5c]"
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
                  disabled={session.approval_status !== "draft"}
                  placeholder="Add a deliverable"
                  className="flex-1 border-2 border-[#0b132b] bg-white px-3.5 py-2 text-sm text-[#0b132b]"
                />
                <button
                  type="submit"
                  disabled={!newItemText.trim() || session.approval_status !== "draft"}
                  aria-label="Add deliverable"
                  className="border-2 border-[#0b132b] bg-[#2ee59d] px-4 py-2 text-[#0b132b] shadow-brutal-sm brutal-press disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            {acceptanceCriteria.length > 0 && (
              <div className="space-y-2 border-t-2 border-[#0b132b] pt-4">
                <h3 className="font-mono text-xs font-black uppercase">
                  Acceptance criteria ({acceptanceCriteria.length})
                </h3>
                <ul className="space-y-2">
                  {acceptanceCriteria.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-2.5 border-2 border-[#0b132b] bg-[#2ee59d] px-3 py-2 text-sm font-bold text-[#0b132b]"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleToggleItem(item.id)}
                        className="h-4 w-4 accent-[#0b132b]"
                      />
                      <span className="flex-1">{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {session.exclusions?.length > 0 && (
              <div className="space-y-2 border-t-2 border-[#0b132b] pt-4">
                <h3 className="font-mono text-xs font-black uppercase text-[#ff3b5c]">
                  Explicitly excluded
                </h3>
                <ul className="space-y-1.5">
                  {session.exclusions.map((ex) => (
                    <li
                      key={ex.id}
                      className="flex items-center gap-2 border-2 border-[#0b132b] bg-[#fff1f3] px-3 py-2 text-xs font-bold text-[#ff3b5c] missing-stripes"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ex.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <section className="space-y-3 border-t-2 border-[#0b132b] pt-4" aria-labelledby="approval-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-[#2448e8]">Client sign-off</p>
                  <h3 id="approval-heading" className="mt-1 text-base font-black uppercase">{(session.approval_status || "draft").replaceAll("_", " ")}</h3>
                </div>
                <span className="border-2 border-[#0b132b] bg-[#f3f6fc] px-2.5 py-1 font-mono text-[10px] font-black uppercase">
                  {session.revision_number || 0} approved versions
                </span>
              </div>
              <p className="text-sm text-[#475569]">Copy a client-ready brief to share. Record the response when it arrives; approved versions stay preserved when a revision starts.</p>
              {approvalNotice && <p role="status" className="text-sm font-bold text-[#2448e8]">{approvalNotice}</p>}
              <div className="flex flex-wrap gap-2">
                {session.approval_status === "draft" && (
                  <button type="button" disabled={busyAction} onClick={handleShareDraft} className="border-2 border-[#0b132b] bg-[#2ee59d] px-3 py-2 font-mono text-[10px] font-black uppercase disabled:opacity-50">Share draft for approval</button>
                )}
                {session.approval_status === "shared" && <>
                  <button type="button" disabled={busyAction} onClick={() => recordClientAction("approve")} className="border-2 border-[#0b132b] bg-[#2ee59d] px-3 py-2 font-mono text-[10px] font-black uppercase disabled:opacity-50">Record approval</button>
                  <button type="button" disabled={busyAction} onClick={() => recordClientAction("request_revision")} className="border-2 border-[#0b132b] bg-[#fff8e1] px-3 py-2 font-mono text-[10px] font-black uppercase disabled:opacity-50">Record change request</button>
                </>}
                {session.approval_status === "revision_requested" && <button type="button" disabled={busyAction} onClick={() => recordClientAction("start_revision")} className="border-2 border-[#0b132b] bg-[#2ee59d] px-3 py-2 font-mono text-[10px] font-black uppercase disabled:opacity-50">Start revision</button>}
                {session.approval_status === "approved" && <button type="button" disabled={busyAction} onClick={() => recordClientAction("start_revision")} className="border-2 border-[#0b132b] bg-[#2ee59d] px-3 py-2 font-mono text-[10px] font-black uppercase disabled:opacity-50">Start revision</button>}
              </div>
              {(session.approval_status === "shared" || session.approval_status === "approved") && <label className="block">
                <span className="mb-1 block font-mono text-[10px] font-black uppercase">Client feedback (optional)</span>
                <textarea value={clientFeedback} onChange={(e) => setClientFeedback(e.target.value)} maxLength={1500} rows={3} placeholder="Record the client's change request or approval note" className="w-full border-2 border-[#0b132b] bg-white p-3 text-sm" />
              </label>}
              {session.approved_version && <div className="border-2 border-[#0b132b] bg-[#f3f6fc] p-3 text-xs">
                <strong>Approved version {session.approved_version.revision_number}</strong> Â· {session.approved_version.approved_at}
                <ul className="mt-2 list-disc pl-5">{session.approved_version.checklist.map((item) => <li key={item.id}>{item.text}</li>)}</ul>
              </div>}
              {session.revision_history?.length > 0 && <ol className="space-y-1 text-xs text-[#475569]">{session.revision_history.map((event, index) => <li key={`${event.timestamp}-${index}`}>Revision {event.revision}: {event.event.replaceAll("_", " ")}{event.feedback ? ` â€” ${event.feedback}` : ""}</li>)}</ol>}
            </section>
          </div>

          {/* Still to be confirmed / Questions for the client */}
          <div className="space-y-3 border-4 border-[#0b132b] bg-[#fff8e1] p-5 shadow-brutal">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-[#925f0d]">
                  Still to be confirmed
                </p>
                <h3 className="mt-1 text-base font-black uppercase text-[#0b132b]">
                  Questions for the client
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleCopy(formatQuestionsForClient(session), setCopiedQuestions)
                }
                className="inline-flex items-center gap-1.5 border-2 border-[#0b132b] bg-white px-3.5 py-2 font-mono text-[11px] font-black uppercase shadow-brutal-sm brutal-press"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {copiedQuestions ? "Questions copied" : "Copy questions"}
                </span>
              </button>
            </div>

            {openQuestions.length === 0 && session.open_decisions.length === 0 ? (
              <p className="font-mono text-xs font-black uppercase text-[#0b132b]">
                All tracked decisions are confirmed!
              </p>
            ) : (
              <ol className="list-decimal space-y-1.5 pl-5 text-sm font-medium text-[#0b132b]">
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
