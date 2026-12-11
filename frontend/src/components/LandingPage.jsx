import React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleCheck,
  Copy,
  HelpCircle,
  LockKeyhole,
  MessageSquareText,
  RotateCcw,
  Search,
} from "lucide-react";

const PREVIEW_ROWS = [
  { label: "Bakery website", status: "Confirmed", confirmed: true },
  { label: "Online ordering", status: "Confirmed", confirmed: true },
  { label: "Payment method", status: "Needs an answer", confirmed: false },
  { label: "Delivery deadline", status: "Needs an answer", confirmed: false },
];

export default function LandingPage({ onNavigateAuth, onScrollToHowItWorks }) {
  return (
    <div className="min-h-screen overflow-hidden bg-grid text-[var(--ink)] page-enter">
      {/* Header */}
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <button
          type="button"
          aria-label="BriefReady home"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-3 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--forest)] shadow-sm">
            <span className="h-3 w-3 rounded-full border-2 border-white" />
          </span>
          <span className="font-semibold tracking-[-0.03em]">
            <span className="text-[var(--ink)]">Brief</span>
            <span className="text-[var(--forest)]">Ready</span>
          </span>
        </button>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigateAuth("signin")}
            className="text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--ink)]"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => onNavigateAuth("signin")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--forest)] px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[var(--forest-dark)]"
          >
            <span>Try BriefReady</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-12 lg:grid-cols-[1.02fr_.98fr] lg:px-10 lg:pb-28 lg:pt-20">
          {/* Left Column */}
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#cfe3d0] bg-white/80 px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-[var(--forest)]">
              <span className="h-2 w-2 rounded-full bg-[var(--amber)]" />
              <span>Scope clarity for people who build</span>
            </div>

            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.065em] text-[var(--ink)] sm:text-6xl lg:text-[76px]">
              Turn a vague ask into a brief you can trust.
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-[var(--muted)]">
              BriefReady helps freelancers and small teams see what a client actually said,
              what is still open, and what each answer could change.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateAuth("signin")}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--forest)] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#25624a]/15 transition hover:-translate-y-0.5 hover:bg-[var(--forest-dark)]"
              >
                <span>Review a project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onScrollToHowItWorks}
                className="inline-flex items-center rounded-xl border border-[var(--line)] bg-white/70 px-5 py-3.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--forest)]"
              >
                See how it works
              </button>
            </div>

            <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-sm text-[var(--muted)]">
              <div className="inline-flex items-center gap-2">
                <CircleCheck className="h-4 w-4 text-[var(--forest)]" aria-hidden="true" />
                <span>Evidence-led</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <LockKeyhole className="h-4 w-4 text-[var(--forest)]" aria-hidden="true" />
                <span>Private by default</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <Copy className="h-4 w-4 text-[var(--forest)]" aria-hidden="true" />
                <span>Easy to share</span>
              </div>
            </div>
          </div>

          {/* Right Column: Tablet Bezel */}
          <div className="relative">
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#d9ebd7] blur-3xl" />
            <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-[#f5dca7] blur-3xl" />

            <div className="relative rounded-[28px] border border-white/70 bg-[#1d332a] p-3 soft-shadow">
              <div className="rounded-[21px] border border-white/10 bg-[#f8faf6] p-4 sm:p-5">
                {/* Top dots + badge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#e7a33e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#8bb991]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#9cb8cb]" />
                  </div>
                  <span className="rounded-full bg-[#eaf3ea] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
                    Live review
                  </span>
                </div>

                {/* Card header + progress */}
                <div className="mt-5 mb-5 flex items-end justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                      Bakery website
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-[var(--ink)]">
                      Scope review
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[var(--muted)]">
                    76% ready
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[#e3eae1]">
                  <div className="h-full w-[76%] rounded-full bg-[var(--forest)]" />
                </div>

                {/* Checklist rows */}
                <div className="mt-5 space-y-2.5">
                  {PREVIEW_ROWS.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between rounded-xl border border-[#e3e9e1] bg-white px-3.5 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                            row.confirmed
                              ? "bg-[#e4f1e5] text-[var(--forest)]"
                              : "bg-[#fff3d9] text-[#a56d13]"
                          }`}
                        >
                          {row.confirmed ? (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <HelpCircle className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                        <span className="text-sm font-semibold text-[var(--ink)]">
                          {row.label}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-bold ${
                          row.confirmed ? "text-[var(--forest)]" : "text-[#a56d13]"
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Next Question Callout */}
                <div className="mt-6 rounded-2xl border border-[#dce8dc] bg-[#f0f7ee] p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-white p-2 text-[var(--forest)]">
                      <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.13em] text-[var(--forest)]">
                        Next question · high impact
                      </p>
                      <p className="mt-1 text-sm font-medium leading-5 text-[var(--ink)]">
                        Should customers pay online or only submit orders?
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-[var(--line)] bg-white/65 py-20"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
              A calmer way to scope
            </p>
            <h2 className="mt-2 text-4xl font-semibold tracking-[-0.05em] text-[var(--ink)] sm:text-5xl">
              Clarity before commitment.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
              BriefReady keeps facts, questions, and possibilities separate so you can move
              faster without accidentally promising more than the client asked for.
            </p>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {/* 01 EvidenceLock */}
              <div className="group rounded-2xl border border-[var(--line)] bg-white p-6 transition hover:-translate-y-1 hover:border-[#afcbb1] hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--muted)]">01</span>
                  <span className="rounded-xl bg-[var(--sage)] p-2.5 text-[var(--forest)] transition group-hover:bg-[var(--forest)] group-hover:text-white">
                    <Search className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
                  EvidenceLock
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Pull out the exact words that support each requirement. No invented
                  features.
                </p>
              </div>

              {/* 02 ScopeIQ */}
              <div className="group rounded-2xl border border-[var(--line)] bg-white p-6 transition hover:-translate-y-1 hover:border-[#afcbb1] hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--muted)]">02</span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--sage)] text-xl font-bold leading-none text-[var(--forest)] transition group-hover:bg-[var(--forest)] group-hover:text-white">
                    ↔
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
                  ScopeIQ
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Explore two ways to solve an open decision without changing the real
                  brief.
                </p>
              </div>

              {/* 03 ClarityLoop */}
              <div className="group rounded-2xl border border-[var(--line)] bg-white p-6 transition hover:-translate-y-1 hover:border-[#afcbb1] hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--muted)]">03</span>
                  <span className="rounded-xl bg-[var(--sage)] p-2.5 text-[var(--forest)] transition group-hover:bg-[var(--forest)] group-hover:text-white">
                    <RotateCcw className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
                  ClarityLoop
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Bring a client reply back into the brief, with a clear trail and undo.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Dark CTA Banner */}
        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="grid gap-8 rounded-[30px] bg-[var(--forest-dark)] px-7 py-10 text-white md:px-12 md:py-12">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#b8dfbd]">
                For freelancers, studios and student teams
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
                Stop guessing what “simple” means. Start with what is true.
              </h2>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onNavigateAuth("signin")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-[var(--forest-dark)] transition hover:bg-[#e8f1e7]"
              >
                <span>Create your first review</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] px-6 py-7 text-sm text-[var(--muted)] lg:px-10">
        <button
          type="button"
          aria-label="BriefReady home"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--forest)]">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-white" />
          </span>
          <span className="font-semibold tracking-[-0.03em] text-[var(--ink)]">
            Brief<span className="text-[var(--forest)]">Ready</span>
          </span>
        </button>
        <span>Evidence-led project clarity for small teams.</span>
      </footer>
    </div>
  );
}
