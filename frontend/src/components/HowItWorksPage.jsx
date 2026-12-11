import React, { useEffect } from "react";
import { ArrowLeft, GitCompare, RotateCcw, Search, ShieldCheck } from "lucide-react";
import BrandLogo from "./BrandLogo.jsx";

export default function HowItWorksPage() {
  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1));
    if (section) section.scrollIntoView();
  }, []);

  return (
    <div className="min-h-screen bg-[#f3f6fc] text-[#04070f]">
      <header className="border-b-4 border-[#0b132b] bg-[#f3f6fc]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <BrandLogo onClick={() => window.location.assign("/")} />
          <a href="/" className="inline-flex items-center gap-2 border-2 border-[#0b132b] bg-white px-4 py-2.5 text-sm font-bold shadow-brutal-sm brutal-press">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to BriefReady
          </a>
        </div>
      </header>
      <main>
        <section
          id="how-it-works"
          className="border-b-8 border-[#0b132b] bg-[#2448e8] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <h1 className="text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
                HOW IT{" "}
                <span className="inline-block -rotate-2 border-4 border-[#0b132b] bg-[#2ee59d] px-3 py-1 text-[#0b132b] shadow-brutal">
                  WORKS
                </span>
              </h1>
              <div className="max-w-md border-2 border-[#0b132b] bg-[#0b132b] px-5 py-4 text-right font-mono text-xs font-black uppercase tracking-[0.1em] text-[#2ee59d] shadow-brutal">
                THREE CLARITY MODULES TO ELIMINATE CLIENT CONFUSION.
              </div>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  num: "01",
                  title: "EVIDENCELOCK",
                  desc: "Pulls out deliverables, constraints, and timelines and verifies every quote against the original text. Flags vague words and contradictions automatically.",
                },
                {
                  num: "02",
                  title: "SCOPEIQ",
                  desc: "Compare two possible client answers side by side on a temporary deep copy. See added deliverables and unlocked questions without altering the brief.",
                },
                {
                  num: "03",
                  title: "CLARITYLOOP",
                  desc: "Record actual client replies, update checklist items with clear provenance, skip irrelevant follow-ups, and undo any step cleanly.",
                },
              ].map((card) => (
                <div
                  key={card.num}
                  id={card.title.toLowerCase()}
                  className="scroll-mt-6 border-4 border-[#0b132b] bg-white p-6 shadow-brutal-lg"
                >
                  <span className="inline-block bg-[#0b132b] px-3 py-1 font-mono text-sm font-black text-[#2ee59d] shadow-brutal-sm">
                    {card.num}
                  </span>

                  <h3 className="mt-6 border-2 border-[#0b132b] bg-[#2ee59d] px-4 py-3 text-xl font-black uppercase tracking-[-0.02em] text-[#0b132b]">
                    {card.title}
                  </h3>

                  <hr className="my-5 border-t-2 border-[#0b132b]" />

                  <p className="text-sm leading-6 text-[#475569]">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b-8 border-[#0b132b] bg-[#f3f6fc] py-16 lg:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[.85fr_1.15fr] lg:px-10">
            {/* Left Document Mockup */}
            <div className="relative">
              <div className="relative border-4 border-[#0b132b] bg-white p-6 shadow-brutal-brand-lg">
                <div className="flex items-center justify-between border-b-2 border-[#0b132b] pb-4">
                  <span className="font-mono text-lg font-black uppercase">
                    FINAL_BRIEF.MD
                  </span>
                  <span className="border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-1 font-mono text-[10px] font-black uppercase text-[#0b132b]">
                    READY TO SHARE
                  </span>
                </div>

                <div className="mt-5">
                  <span className="inline-block bg-[#2448e8] px-2.5 py-1 font-mono text-[10px] font-black uppercase text-white">
                    ✓ DELIVERABLES CHECKLIST
                  </span>
                  <div className="mt-3 space-y-2 border-l-4 border-[#2448e8] pl-3 text-xs font-semibold text-[#0b132b]">
                    <p>☑ Responsive bakery website</p>
                    <p>☑ Online order request form</p>
                    <p>☐ Test order reaches the owner</p>
                  </div>
                </div>

                <div className="mt-6 border-t-2 border-dashed border-[#0b132b] pt-4">
                  <span className="inline-block border-2 border-[#0b132b] bg-[#ff3b5c] px-2.5 py-1 font-mono text-[10px] font-black uppercase text-white">
                    EXPLICITLY EXCLUDED
                  </span>
                  <ul className="mt-3 space-y-1 text-xs font-bold text-[#ff3b5c]">
                    <li>- Online payment gateway (client excluded)</li>
                    <li>- Unverified AI claims (downgraded)</li>
                  </ul>
                </div>

                <div className="mt-6 bg-[#0b132b] px-4 py-3 font-mono text-[11px] font-black uppercase tracking-[0.1em] text-[#2ee59d]">
                  COPIED TO CLIPBOARD · 100% VERIFIED
                </div>
              </div>
            </div>

            {/* Right Creative Content */}
            <div>
              <h2 className="text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] sm:text-5xl">
                You are a{" "}
                <span className="inline-block -rotate-1 border-4 border-[#0b132b] bg-[#2ee59d] px-2.5 py-0.5 shadow-brutal-sm">
                  builder.
                </span>
                <br />
                Not a mind reader.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-[1.65] text-[#475569]">
                Four safeguards that keep your intake grounded in real client
                evidence instead of assumptions.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: Search,
                    title: "VERIFIED SOURCE QUOTES",
                    desc: "Click any requirement to highlight the exact character span inside the client's raw text.",
                  },
                  {
                    icon: GitCompare,
                    title: "WHAT-IF SCOPE PREVIEW",
                    desc: "Compare two answers side by side without modifying your confirmed deliverables.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "NEGATIVE CONSTRAINTS",
                    desc: "Phrases like “no online payments” stay locked in Excluded from Scope.",
                  },
                  {
                    icon: RotateCcw,
                    title: "CLARITYLOOP UNDO",
                    desc: "Every clarification is logged with timestamped provenance and one-click undo.",
                  },
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.title}
                      className="border-2 border-[#0b132b] bg-white p-5 shadow-brutal"
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center border-2 border-[#0b132b] bg-[#2ee59d]">
                        <Icon className="h-4 w-4 text-[#0b132b]" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-sm font-black uppercase tracking-tight">
                        {tool.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-5 text-[#475569]">
                        {tool.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
