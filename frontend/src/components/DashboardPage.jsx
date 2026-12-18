import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";

const SAMPLE_REQUEST = "Build a modern website for my bakery with online ordering. I need it ASAP.";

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
  favoritesOnly = false,
  guestMode = false,
  onNewReview,
  onOpenBrief,
  onToggleFavorite,
  onDeleteBrief,
  busy,
  actionError,
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const readyCount = briefs.filter((b) => b.readiness?.is_ready).length;
  const openQuestionsCount = briefs.reduce(
    (sum, b) => sum + (b.questions?.filter((q) => q.status === "open").length || 0),
    0
  );

  const filteredBriefs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return briefs.filter((brief) =>
      (!favoritesOnly || brief.favorite) &&
      (!q || brief.project_title?.toLowerCase().includes(q) ||
        brief.original_request?.toLowerCase().includes(q))
    );
  }, [briefs, searchQuery, favoritesOnly]);

  return (
    <div className="page-enter mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-5 border-b-4 border-[#0b132b] pb-7 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block border-2 border-[#0b132b] bg-[#2448e8] px-2.5 py-1 font-mono text-[11px] font-black uppercase tracking-[0.14em] text-white">
            {formatDateLabel()}
          </span>
          <h1 className="mt-3 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] sm:text-5xl">
            {favoritesOnly ? "Favourites" : "Good work starts here."}
          </h1>
          <p className="mt-3 text-sm font-medium text-[#475569] sm:text-base">
            {favoritesOnly ? "Quick access to your starred briefs." : "Review the unknowns before they become rework."}
          </p>
        </div>

        <button
          type="button"
          onClick={onNewReview}
          disabled={busy}
          className="inline-flex items-center gap-2 self-start border-2 border-[#0b132b] bg-[#2ee59d] px-5 py-3.5 font-mono text-xs font-black uppercase tracking-[0.1em] text-[#0b132b] shadow-brutal brutal-press hover:bg-[#22d38d] sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New review</span>
        </button>
      </div>

      {!favoritesOnly && (
        <section className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="border-4 border-[#0b132b] bg-white p-5 shadow-brutal">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-black uppercase tracking-[0.1em] text-[#475569]">
                Total briefs
              </span>
              <span className="border-2 border-[#0b132b] bg-[#2448e8] p-2 text-white">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-4xl font-black tracking-[-0.04em]">
              {briefs.length}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase text-[#475569]">
              {guestMode ? "Temporary guest session" : "Saved to your account"}
            </p>
          </div>

          <div className="border-4 border-[#0b132b] bg-white p-5 shadow-brutal">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-black uppercase tracking-[0.1em] text-[#475569]">
                Ready to quote
              </span>
              <span className="border-2 border-[#0b132b] bg-[#2ee59d] p-2 text-[#0b132b]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-4xl font-black tracking-[-0.04em]">
              {readyCount}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase text-[#475569]">
              All critical fields resolved
            </p>
          </div>

          <div className="border-4 border-[#0b132b] bg-white p-5 shadow-brutal">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-black uppercase tracking-[0.1em] text-[#475569]">
                Open questions
              </span>
              <span className="border-2 border-[#0b132b] bg-[#fff8e1] p-2 text-[#ffb703]">
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-4xl font-black tracking-[-0.04em]">
              {openQuestionsCount}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase text-[#475569]">
              Waiting on client answers
            </p>
          </div>
        </section>
      )}

      {/* Briefs Section */}
      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-[-0.03em]">
              Your briefs
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              {guestMode
                ? "Briefs in this temporary guest workspace."
                : "Reviewed requests saved to your account."}
            </p>
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#0b132b]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search briefs..."
              aria-label="Search briefs"
              className="w-56 border-2 border-[#0b132b] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0b132b] placeholder:text-[#64748b] sm:w-64"
            />
          </div>
        </div>

        {actionError && <p role="alert" className="mt-4 font-bold text-[#a21732]">{actionError}</p>}

        {filteredBriefs.length === 0 ? (
          <div className="mt-6 border-4 border-dashed border-[#0b132b] bg-white p-10 text-center shadow-brutal">
            <h3 className="text-xl font-black uppercase tracking-[-0.02em]">
              {favoritesOnly
                ? searchQuery.trim() ? "No favourites match that search." : "No favourites yet."
                : briefs.length === 0 ? "Your first clear brief starts with one message." : "No briefs match that search."}
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#475569]">
              {favoritesOnly
                ? "Star a brief from Overview to see it here."
                : briefs.length === 0
                  ? "Paste the request exactly as your client sent it. BriefReady keeps the source visible while surfacing the questions that matter."
                  : "Clear your search filter or start a fresh review."}
            </p>
            <button
              type="button"
              onClick={onNewReview}
              className="mt-6 inline-flex items-center gap-2 border-2 border-[#0b132b] bg-[#2ee59d] px-5 py-3 font-mono text-xs font-black uppercase tracking-[0.1em] text-[#0b132b] shadow-brutal-sm brutal-press hover:bg-[#22d38d]"
            >
              <span>Create a review</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            {!favoritesOnly && briefs.length === 0 && (
              <button
                type="button"
                onClick={() => onNewReview(SAMPLE_REQUEST)}
                className="mt-3 inline-flex items-center gap-2 border-2 border-[#0b132b] bg-[#2448e8] px-5 py-3 font-mono text-xs font-black uppercase tracking-[0.1em] text-white shadow-brutal-sm brutal-press hover:bg-[#1d3ccc]"
              >
                <span>Try a sample request</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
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
                <article key={brief.session_id} className="flex min-w-0 flex-col border-4 border-[#0b132b] bg-white shadow-brutal">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onOpenBrief(brief)}
                    className="flex w-full flex-1 flex-col justify-between p-5 text-left hover:bg-[#f3f6fc] disabled:opacity-60"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="border-2 border-[#0b132b] bg-[#2ee59d] p-2 text-[#0b132b]">
                          <FileText className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-[11px] font-bold uppercase text-[#475569]">
                          {formatUpdatedAt(brief.updatedAt)}
                        </span>
                      </div>

                      <h3 className="mt-4 text-xl font-black uppercase tracking-[-0.02em] text-[#0b132b]">
                        {brief.project_title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#475569]">
                        {brief.original_request}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t-2 border-[#0b132b] pt-4">
                      <span className="border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-0.5 font-mono text-[11px] font-black uppercase text-[#0b132b]">
                        {confirmedCount} confirmed
                      </span>
                      <span className="border-2 border-[#0b132b] bg-[#fff8e1] px-2.5 py-0.5 font-mono text-[11px] font-black uppercase text-[#925f0d]">
                        {openCount} open
                      </span>
                    </div>
                  </button>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#0b132b] px-5 py-3">
                    <button
                      type="button"
                      disabled={busy}
                      aria-pressed={Boolean(brief.favorite)}
                      onClick={() => onToggleFavorite(brief.session_id)}
                      className={`inline-flex items-center gap-2 border-2 border-[#0b132b] px-3 py-2 text-sm font-bold disabled:opacity-60 ${brief.favorite ? "bg-[#fff8e1]" : "bg-white"}`}
                    >
                      <Star className={`h-4 w-4 ${brief.favorite ? "fill-current" : ""}`} aria-hidden="true" />
                      Favorite
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onDeleteBrief(brief)}
                      className="inline-flex items-center gap-2 px-2 py-2 text-sm font-bold text-[#a21732] hover:underline disabled:opacity-60"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
