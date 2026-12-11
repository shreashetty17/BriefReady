import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import RequirementRow from "./RequirementRow.jsx";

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
  session,
  actionError,
  onEditRequest,
  onOpenClarity,
}) {
  const [expandedReqId, setExpandedReqId] = useState(
    session?.requirements?.[0]?.id || null
  );

  const selectedReq =
    session?.requirements?.find((r) => r.id === expandedReqId) || null;

  const confirmedCount =
    session?.requirements?.filter((r) => r.status === "confirmed").length || 0;
  const unclearCount =
    session?.requirements?.filter((r) => r.status === "unclear").length || 0;
  const missingCount =
    session?.requirements?.filter((r) => r.status === "missing").length || 0;

  return (
    <div className="page-enter mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--line)] pb-8">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onEditRequest}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit request</span>
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
              Step 2 of 4
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Check the requirements
            </h1>
            <p className="mt-2 text-base text-[var(--muted)]">See what the client asked for and what you still need to confirm.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenClarity}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--forest)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--forest-dark)]"
        >
          Go to questions
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-8 space-y-8">
        <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${session.readiness.is_ready
          ? "bg-[var(--sage)] text-[var(--forest-dark)]"
          : "bg-[var(--amber-soft)] text-[#925f0d]"}`}>
          {session.readiness.is_ready ? "Key details confirmed" : "Questions remain"}
        </span>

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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <section aria-label="Original client message" className="self-start rounded-2xl border border-[#dce8dc] bg-[#f0f7ee] p-5 sm:p-6">
            <h3 className="text-lg font-semibold">Original client message</h3>
            <p className="mb-4 mt-1 text-sm text-[var(--muted)]">
              Choose an item to see the words it came from.
            </p>
            <div className="rounded-xl border border-[var(--line)] bg-white p-4 break-words">
              <HighlightedOriginalText text={session.original_request} selectedReq={selectedReq} />
            </div>
          </section>
          {/* Requirement Review Card */}
          <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow sm:p-6">
            <h3 className="text-lg font-semibold">What the client asked for</h3>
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
    </div>
  );
}
