import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  LayoutGrid,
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
  if (!isoString) return "Just now";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "Just now";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function DashboardPage({
  briefs = [],
  onNewReview,
  onOpenBrief,
  loadingBriefId,
  onDeleteBrief,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchInput, setShowSearchInput] = useState(false);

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
    <div className="page-enter mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
            {formatDateLabel()}
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.06em] sm:text-5xl">
            Good work starts here.
          </h1>
          <p className="mt-3 text-base text-[var(--muted)]">
            Review the unknowns before they become rework.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewReview}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[var(--forest)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--forest-dark)] sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New review</span>
        </button>
      </div>

      {/* 3 KPI Cards */}
      <section className="mt-9 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[var(--muted)]">
              Total briefs
            </span>
            <span className="rounded-xl bg-[var(--sage)] p-2 text-[var(--forest)]">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">
            {briefs.length}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">Your saved projects</p>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[var(--muted)]">
              Ready to discuss
            </span>
            <span className="rounded-xl bg-[var(--amber-soft)] p-2 text-[#a56d13]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">
            {readyCount}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">Enough clarity to quote</p>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-white p-5 card-shadow">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[var(--muted)]">
              Open questions
            </span>
            <span className="rounded-xl bg-[var(--blue-soft)] p-2 text-[var(--blue)]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">
            {openQuestionsCount}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Waiting on client answers
          </p>
        </div>
      </section>

      {/* Briefs Section */}
      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.03em]">
              Your briefs
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Every saved review, in one place.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Toggle search"
              onClick={() => setShowSearchInput((s) => !s)}
              className="rounded-lg border border-[var(--line)] bg-white p-2.5 text-[var(--muted)] transition hover:border-[var(--forest)] hover:text-[var(--ink)]"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowSearchInput(true)}
                placeholder="Search briefs"
                aria-label="Search briefs"
                className={`rounded-lg border border-[var(--line)] bg-white py-2 pl-9 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] transition-all ${
                  showSearchInput || searchQuery ? "w-52 sm:w-64" : "w-36 sm:w-44"
                }`}
              />
            </div>
          </div>
        </div>

        {filteredBriefs.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-white/75 p-10 text-center">
            <h3 className="text-lg font-semibold tracking-[-0.02em]">
              {briefs.length === 0
                ? "Your first clear brief starts with one message."
                : "No briefs match that search."}
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--muted)]">
              {briefs.length === 0
                ? "Paste the request exactly as your client sent it. BriefReady will keep the source visible while it surfaces the questions that matter."
                : "Try clearing the search filter or start a new review."}
            </p>
            <button
              type="button"
              onClick={onNewReview}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--forest)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--forest-dark)]"
            >
              <span>Create a review</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
