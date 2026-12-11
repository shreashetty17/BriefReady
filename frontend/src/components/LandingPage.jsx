import React from "react";
import {
  ArrowRight,
  Check,
  HelpCircle,
  MessageSquareText,
  RotateCcw,
  Search,
} from "lucide-react";
import BrandLogo from "./BrandLogo.jsx";

const PREVIEW_ROWS = [
  { label: "Yoga studio website", status: "Confirmed", confirmed: true },
  { label: "Trial class bookings", status: "Confirmed", confirmed: true },
  { label: "Booking confirmation", status: "Needs an answer", confirmed: false },
  { label: "Launch date", status: "Needs an answer", confirmed: false },
];

export default function LandingPage({
  onScrollToHowItWorks,
  isAuthenticated = false,
}) {
  return (
    <div className="min-h-screen overflow-hidden bg-[#fbfaf4] text-[var(--ink)]">
      {/* Header */}
      <header className="border-b-2 border-[#223f32] bg-[#fbfaf4]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-4 px-5 py-5 sm:px-6 lg:px-10">
          <BrandLogo
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          />

          <nav aria-label="Account" className="flex flex-wrap items-center gap-3 sm:gap-4">
            {isAuthenticated ? (
              <a href="/dashboard" className="rounded-md border border-[#18372b] bg-[#214d3b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#173829]">
                Open workspace
              </a>
            ) : (
              <>
                <a href="/auth" className="rounded-md px-3 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--sage)]">
                  Sign in
                </a>
                <a href="/auth?mode=signup" className="rounded-md border border-[#18372b] bg-[#214d3b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#173829]">
                  Sign up
                </a>
                <a href="/demo" className="rounded-md border border-[#355748] bg-white px-4 py-2.5 text-sm font-semibold text-[#214d3b] hover:bg-[#e6eee4]">
                  Try demo
                </a>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main>
        <section className="landing-hero-grid border-b-2 border-[#223f32]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-14 sm:py-20 lg:grid-cols-[1.04fr_.96fr] lg:gap-16 lg:px-10 lg:py-24">
            <div>
              <p className="mb-5 text-sm font-bold tracking-wide text-[#245940]">For freelancers and small teams</p>
              <h1 className="max-w-[15ch] font-serif text-[clamp(2.8rem,6vw,5.25rem)] font-bold leading-[1.02] tracking-[-0.045em] text-[#142e23]">
                From client message
                <span className="block italic text-[#2d6548]">to a clear brief.</span>
              </h1>

              <p className="mt-6 max-w-lg text-lg leading-8 text-[#40544a]">
                Paste a client’s message to see what they asked for, what’s missing, and what each answer could change. Then edit a brief you can share.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={isAuthenticated ? "/request" : "/demo"}
                  className="inline-flex items-center gap-2 rounded-md border-2 border-[#18372b] bg-[#dbe9ad] px-5 py-3 text-sm font-bold text-[#193729] shadow-[0_3px_0_#18372b] transition hover:bg-[#e8f1c9]"
                >
                  <span>{isAuthenticated ? "Review a project" : "Try the sample review"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onScrollToHowItWorks}
                  className="inline-flex items-center rounded-md px-3 py-3 text-sm font-semibold text-[#214d3b] underline underline-offset-4 hover:bg-[#edf2e4]"
                >
                  See how it works
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border-2 border-[#244537] bg-[#fbfcf8] shadow-[0_18px_45px_#24453720]">
              <div className="flex items-center justify-between gap-4 border-b-2 border-[#244537] bg-[#e1ebd8] px-4 py-3 sm:px-6">
                <span className="text-sm font-bold text-[#203c30]">Review preview</span>
                <span className="text-xs font-semibold text-[#355748]">Example project</span>
              </div>
              <div className="p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d0dacd] pb-4">
                  <h2 className="text-2xl font-bold tracking-tight text-[#193729]">Yoga studio website</h2>
                  <span className="rounded-md bg-[#e8efd9] px-2.5 py-1 text-xs font-semibold text-[#355748]">2 open questions</span>
                </div>

                {/* Checklist rows */}
                <div className="mt-2">
                  {PREVIEW_ROWS.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e9de] py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-md ${
                            row.confirmed
                              ? "bg-[#e4f1e5] text-[var(--forest)]"
                              : "bg-[#fff3d9] text-[#815a23]"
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
                          row.confirmed ? "text-[var(--forest)]" : "text-[#815a23]"
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Next Question Callout */}
                <div className="mt-5 rounded-md border-l-4 border-[#527e59] bg-[#e6efe0] p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-white p-2 text-[var(--forest)]">
                      <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.13em] text-[var(--forest)]">
                        Next question
                      </p>
                      <p className="mt-1 text-sm font-medium leading-5 text-[var(--ink)]">
                        How should the studio confirm trial bookings?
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
          className="border-b border-[#c9d6c8] bg-[#fbfaf4] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
              How it works
            </p>
            <h2 className="mt-2 text-4xl font-semibold tracking-[-0.05em] text-[var(--ink)] sm:text-5xl">
              What happens after you paste a request
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
              BriefReady keeps facts, questions, and possibilities separate so you can move
              faster without accidentally promising more than the client asked for.
            </p>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {/* 01 EvidenceLock */}
              <div className="group rounded-lg border border-[#789383] border-t-4 border-t-[#2d6548] bg-white p-6">
                <div className="flex items-center">
                  <span className="rounded-lg bg-[var(--sage)] p-2.5 text-[var(--forest)] transition group-hover:bg-[var(--forest)] group-hover:text-white">
                    <Search className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
                  Check the requirements
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Paste the client’s message and see which details are clear, missing, or need an answer.
                </p>
              </div>

              {/* 02 ScopeIQ */}
              <div className="group rounded-lg border border-[#789383] border-t-4 border-t-[#2d6548] bg-white p-6">
                <div className="flex items-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--sage)] text-xl font-bold leading-none text-[var(--forest)] transition group-hover:bg-[var(--forest)] group-hover:text-white">
                    ↔
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
                  Answer open questions
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Add the client’s replies and compare options when you need to see what each choice changes.
                </p>
              </div>

              {/* 03 ClarityLoop */}
              <div className="group rounded-lg border border-[#789383] border-t-4 border-t-[#2d6548] bg-white p-6">
                <div className="flex items-center">
                  <span className="rounded-lg bg-[var(--sage)] p-2.5 text-[var(--forest)] transition group-hover:bg-[var(--forest)] group-hover:text-white">
                    <RotateCcw className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
                  Edit and share the brief
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Check the list of deliverables, edit the draft, and copy it when you’re ready to share.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Dark CTA Banner */}
        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="grid gap-10 rounded-xl border-2 border-[#18372b] bg-[#214d3b] px-7 py-10 text-white md:grid-cols-[1fr_auto] md:items-end md:px-12 md:py-12">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#b8dfbd]">
                For freelancers, studios and student teams
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
                Stop guessing what “simple” means. Start with what is true.
              </h2>
            </div>

            <div>
              <a
                href={isAuthenticated ? "/request" : "/demo"}
                className="inline-flex items-center rounded-md bg-[#dbe9ad] px-5 py-3.5 text-sm font-semibold text-[#193729] hover:bg-[#e8f1c9]"
              >
                <span>Create your first review</span>
                <ArrowRight className="ml-2 inline h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] px-6 py-7 text-sm text-[var(--muted)] lg:px-10">
        <BrandLogo
          compact
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        />
        <span>Evidence-led project clarity for small teams.</span>
      </footer>
    </div>
  );
}
