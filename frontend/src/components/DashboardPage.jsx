import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  Plus,
  Search,
} from "lucide-react";

function formatDateLabel() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatUpdatedAt(isoString) {
  if (!isoString) return "JUST NOW";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "JUST NOW";
  return d
    .toLocaleDateString("en-US", { month: "short", day: "numeric" })
    .toUpperCase();
}

export default function DashboardPage({
  briefs = [],
  onNewReview,
  onOpenBrief,
  loadingBriefId,
  onDeleteBrief,
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const readyCount = briefs.filter((b) => b.readiness?.is_ready).length;
  const openQuestionsCount = briefs.reduce(
    (sum, b) => sum + (b.questions?.filter((q) => q.status === "open").length || 0),
    0
  );

  const filteredBriefs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return briefs;
    return briefs.filter(
      (b) =>
        b.project_title?.toLowerCase().includes(q) ||
        b.original_request?.toLowerCase().includes(q)
    );
  }, [briefs, searchQuery]);

  return (
    <div className="page-enter mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-5 border-b-4 border-[#292d43] pb-7 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block border-2 border-[#292d43] bg-[var(--accent)] px-2.5 py-1 font-mono text-[11px] font-black uppercase tracking-[0.14em]">
            {formatDateLabel()}
          </span>
          <h1 className="mt-3 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] sm:text-5xl">
            Good work starts here.
          </h1>
          <p className="mt-3 text-sm font-medium text-[#58546a] sm:text-base">
            Review the unknowns before they become rework.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewReview}
          className="inline-flex items-center gap-2 self-start border-2 border-[#292d43] bg-[var(--accent)] px-5 py-3.5 font-mono text-xs font-black uppercase tracking-[0.1em] text-[#24283a] shadow-brutal brutal-press sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New review</span>
        </button>
      </div>

      {/* 3 KPI Cards */}
      <section className="mt-8 grid gap-5 sm:grid-cols-3">
        <div className="border-4 border-[#292d43] bg-white p-5 shadow-brutal">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-black uppercase tracking-[0.1em] text-[#58546a]">
              Total briefs
            </span>
            <span className="border-2 border-[#292d43] bg-[var(--accent)] p-2 text-[#24283a]">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 text-4xl font-black tracking-[-0.04em]">
            {briefs.length}
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase text-[#58546a]">
            Saved briefs
          </p>
        </div>

        <div className="border-4 border-[#292d43] bg-white p-5 shadow-brutal">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-black uppercase tracking-[0.1em] text-[#58546a]">
              Ready to quote
            </span>
            <span className="border-2 border-[#292d43] bg-[#ecfdf5] p-2 text-[#00bb7f]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 text-4xl font-black tracking-[-0.04em]">
            {readyCount}
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase text-[#58546a]">
            All critical fields resolved
          </p>
        </div>

        <div className="border-4 border-[#292d43] bg-white p-5 shadow-brutal">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-black uppercase tracking-[0.1em] text-[#58546a]">
              Open questions
            </span>
            <span className="border-2 border-[#292d43] bg-[#fffbeb] p-2 text-[#f99c00]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 text-4xl font-black tracking-[-0.04em]">
            {openQuestionsCount}
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase text-[#58546a]">
            Waiting on client answers
          </p>
        </div>
      </section>

      {/* Briefs Section */}
      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-[-0.03em]">
              Your briefs
            </h2>
            <p className="mt-1 text-sm text-[#58546a]">
              Open or search your saved briefs.
            </p>
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#24283a]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search briefs..."
              aria-label="Search briefs"
              className="w-56 border-2 border-[#292d43] bg-white py-2.5 pl-9 pr-3 text-sm text-[#24283a] placeholder:text-[#6b7280] sm:w-64"
            />
          </div>
        </div>

        {filteredBriefs.length === 0 ? (
          <div className="mt-6 border-4 border-dashed border-[#292d43] bg-white p-10 text-center shadow-brutal">
            <h3 className="text-xl font-black uppercase tracking-[-0.02em]">
              {briefs.length === 0
                ? "Your first clear brief starts with one message."
                : "No briefs match that search."}
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#58546a]">
              {briefs.length === 0
                ? "Paste the request exactly as your client sent it. BriefReady keeps the source visible while surfacing the questions that matter."
                : "Clear your search filter or start a fresh review."}
            </p>
            <button
              type="button"
              onClick={onNewReview}
              className="mt-6 inline-flex items-center gap-2 border-2 border-[#292d43] bg-[var(--accent)] px-5 py-3 font-mono text-xs font-black uppercase tracking-[0.1em] text-[#24283a] shadow-brutal-sm brutal-press"
            >
              <span>Create a review</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredBriefs.map((brief) => {
              const confirmedCount =
                brief.requirements?.filter((r) => r.status === "confirmed").length ||
                0;
              const openCount =
                brief.questions?.filter((q) => q.status === "open").length || 0;
              return (
                <article key={brief.savedId || brief.session_id} className="rounded-2xl border border-[var(--line)] bg-white card-shadow">
                  <button
                    disabled={loadingBriefId !== null}
                    type="button"
                    onClick={() => onOpenBrief(brief)}
                    aria-busy={loadingBriefId === brief.savedId}
                    className="flex w-full flex-col justify-between rounded-2xl p-5 text-left"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-xl bg-[var(--sage)] p-2 text-[var(--forest)]">
                          <FileText className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-medium text-[var(--muted)]">
                          {formatUpdatedAt(brief.updatedAt)}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-[var(--ink)]">
                        {brief.project_title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
                        {brief.original_request}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--sage)] px-2.5 py-1 text-xs font-semibold text-[var(--forest-dark)]">
                        {confirmedCount} confirmed
                      </span>
                      <span className="rounded-full bg-[var(--amber-soft)] px-2.5 py-1 text-xs font-semibold text-[#925f0d]">
                        {openCount} open
                      </span>
                    </div>
                  </button>
                  {brief.savedId && (
                    <button
                      type="button"
                      disabled={loadingBriefId !== null}
                      onClick={() => onDeleteBrief(brief)}
                      className="mx-5 mb-4 text-xs font-semibold underline"
                    >
                      Delete saved brief
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
