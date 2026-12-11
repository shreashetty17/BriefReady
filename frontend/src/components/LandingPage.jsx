import React, { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  GitCompare,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import BrandLogo from "./BrandLogo.jsx";
import { UPLOADED_EXAMPLES as DEMO_SAMPLES } from "../reviewExamples.js";

const FAQS = [
  {
    q: "WHAT DOES EVIDENCELOCK ACTUALLY VERIFY?",
    a: "Every confirmed requirement must match an exact substring in the client's original message. If an AI extraction invents a quote or target that isn't in the source text, EvidenceLock downgrades it to Unclear for human review.",
  },
  {
    q: "HOW DOES SCOPEIQ WORK WITHOUT CHANGING MY BRIEF?",
    a: "ScopeIQ evaluates two possible client answers (such as Order Form vs. Online Checkout) on a temporary deep copy of your session. You see added deliverables, exclusions, and unlocked follow-ups side by side while your confirmed brief stays untouched.",
  },
  {
    q: "DOES BRIEFREADY KEEP NEGATIVE CONSTRAINTS LIKE 'NO ONLINE PAYMENTS'?",
    a: "Yes. Negations are explicitly preserved under Excluded from Scope so payment gateways or unwanted features are never accidentally added to your checklist.",
  },
  {
    q: "WHAT HAPPENS WHEN A CLIENT REPLIES LATER?",
    a: "ClarityLoop records the client's real answer, updates affected checklist items with client_clarification provenance, skips irrelevant follow-up questions, and saves a full undo snapshot so any step can be reversed.",
  },
  {
    q: "IS CLIENT DATA STORED PERMANENTLY?",
    a: "Demo reviews are temporary. If you sign in and choose to save a brief, BriefReady stores that review and its source message in your private account.",
  },
];

function runQuickHeuristic(text) {
  const lower = text.toLowerCase();
  const vague = ["modern", "fast", "asap", "simple", "clean", "nice", "soon"].filter(
    (w) => lower.includes(w)
  );
  const hasNegation = /\bno\s+online\s+payment|\bno\s+payment|\bdon't\s+want/i.test(
    text
  );
  const hasTimeline = /\b(week|day|month|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2}\/\d{1,2})/i.test(
    text
  );
  const hasBudget = /(\$|usd|inr|eur|budget|\d+k)/i.test(text);
  return {
    vague,
    hasNegation,
    missing: [
      !hasTimeline ? "Concrete deadline" : null,
      !hasBudget ? "Budget / fee expectation" : null,
      !/\b(acceptance criteria|handover|done when)\b/i.test(text) ? "Handover acceptance criteria" : null,
    ].filter(Boolean),
  };
}

export default function LandingPage({
  isAuthenticated = false,
}) {
  const [selectedSampleId, setSelectedSampleId] = useState("bakery");
  const [quickInput, setQuickInput] = useState("");
  const [quickResult, setQuickResult] = useState(null);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const activeSample =
    DEMO_SAMPLES.find((s) => s.id === selectedSampleId) || DEMO_SAMPLES[0];

  const startPath = isAuthenticated ? "/request" : "/demo";
  const samplePath = `${startPath}?example=${activeSample.id}`;

  const handleQuickScore = () => {
    if (quickInput.trim().length < 20) return;
    setQuickResult(runQuickHeuristic(quickInput.trim()));
  };

  return (
    <div className="min-h-screen bg-[#f8f9f5] text-[#24283a]">
      <header className="border-b-[3px] border-[#292d43] bg-[#f8f9f5]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-7 lg:px-10">
          <BrandLogo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
          <nav aria-label="Account" className="flex flex-wrap items-center gap-2 text-sm font-bold sm:gap-4">
            {isAuthenticated ? (
              <a href="/dashboard" className="rounded-md bg-[#24283a] px-4 py-2.5 text-white">Open workspace</a>
            ) : (
              <>
                <a href="/auth" className="px-2 py-2 hover:underline">Sign in</a>
                <a href="/auth?mode=signup" className="px-2 py-2 hover:underline">Sign up</a>
                <a href="/demo" className="rounded-md border-2 border-[#292d43] bg-[var(--accent)] px-4 py-2 text-[#24283a] shadow-brutal-sm">Try demo</a>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="upload-hero border-b-[3px] border-[#292d43]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-7 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-24">
            <div>
              <p className="mb-5 inline-block border border-[#292d43] bg-[#f8f9f5] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#292d43]">For freelancers and small teams</p>
              <h1 className="max-w-xl text-[clamp(2.65rem,6.1vw,5.15rem)] font-black leading-[1.02] tracking-[-0.065em] text-[#24283a]">
                Get clear on scope.
                <span className="mt-2 block w-fit bg-[var(--accent)] px-2 pb-1">Then build it.</span>
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-8 text-[#58546a]">
                Turn a client’s message into a project brief. See the evidence for what’s agreed and compare what different answers would change.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a href={startPath} className="inline-flex items-center gap-2 border-2 border-[#292d43] bg-[var(--accent)] px-5 py-3 text-sm font-bold shadow-brutal brutal-press">
                  {isAuthenticated ? "Start a review" : "Try a sample review"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a href="#try-it" className="inline-flex items-center gap-2 text-sm font-bold underline underline-offset-4">
                  Explore examples <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="border-2 border-[#292d43] bg-[#24283a] text-white shadow-brutal-lg">
              <p className="border-b-2 border-[#292d43] bg-[var(--accent)] px-5 py-3 text-sm font-extrabold text-[#24283a] sm:px-7">Example review · Catering studio</p>
              <div className="p-5 sm:p-7">
                <p className="border-l-2 border-[var(--accent)] bg-white/10 p-4 text-lg leading-7">
                  “Build a website with <mark className="bg-[var(--accent)] px-0.5 text-[#24283a]">three pages and five pages</mark> for my catering studio.”
                </p>
                <div className="mt-5 flex gap-3 border-b border-white/20 pb-4">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <div><p className="text-xs font-bold text-[#c5c1cf]">Confirmed requirement</p><p className="font-semibold">Website for a catering studio</p></div>
                </div>
                <div className="flex gap-3 pt-4">
                  <Search className="mt-1 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <div><p className="text-xs font-bold text-[#c5c1cf]">Question to ask</p><p className="font-semibold">Do you need three pages or five?</p></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive Live Demo */}
        <section
          id="try-it"
          className="bg-brutal-grid border-b-2 border-[#292d43] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="mb-8 flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#58546a]">
              <span>SAMPLE REVIEWS</span>
              <span>[ 03 SAMPLE MESSAGES ]</span>
            </div>

            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block border-2 border-[#292d43] bg-[#24283a] px-3 py-1 font-mono text-[11px] font-black uppercase tracking-[0.14em] text-[var(--accent)]">
                SEE IT WORK · SAMPLE CLIENT MESSAGES
              </span>
              <h2 className="mt-4 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                Explore a client request.
                <br />
                See what needs an answer.
              </h2>
              <p className="mt-4 text-base leading-[1.65] text-[#58546a]">
                Three real-world client messages. Watch EvidenceLock verify
                every phrase, preserve negative constraints, and surface open
                decisions before you quote.
              </p>
            </div>

            {/* 3 Sample Tabs */}
            <div className="mt-10 grid gap-3 md:grid-cols-3">
              {DEMO_SAMPLES.map((sample) => {
                const isActive = sample.id === selectedSampleId;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setSelectedSampleId(sample.id)}
                    aria-pressed={sample.id === selectedSampleId}
                    className={`border-2 border-[#292d43] px-4 py-3 text-left font-mono text-xs font-black uppercase tracking-[0.06em] brutal-press ${
                      isActive
                        ? "bg-[var(--accent)] text-[#24283a] shadow-brutal"
                        : "bg-white text-[#24283a] hover:bg-[#fbf0e4]"
                    }`}
                  >
                    {sample.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Split 2-Panel Workspace Preview */}
            <div className="mt-5 grid border-4 border-[#292d43] bg-white shadow-brutal-lg lg:grid-cols-2">
              {/* Left Raw Input */}
              <div className="flex flex-col justify-between border-b-4 border-[#292d43] bg-white p-6 lg:border-b-0 lg:border-r-4">
                <div>
                  <p className="font-mono text-xs font-black uppercase tracking-[0.12em]">
                    1 · CLIENT MESSAGE · RAW INPUT
                  </p>
                  <div className="mt-4 min-h-[150px] border-2 border-[#292d43] bg-[#f8f9f5] p-4 text-base font-medium leading-7 text-[#24283a]">
                    “{activeSample.request}”
                  </div>
                  <div className="mt-3 flex items-center justify-between font-mono text-[11px] font-bold uppercase text-[#58546a]">
                    <span>{activeSample.request.length} CHARS</span>
                    <span>{activeSample.request.trim().split(/\s+/).length} WORDS</span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-center gap-2 border-2 border-[#292d43] bg-[var(--accent)] px-4 py-3 font-mono text-xs font-black uppercase tracking-[0.1em] shadow-brutal-sm">
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  <span>EVIDENCELOCK ANALYSIS COMPLETE ✓</span>
                </div>
              </div>

              {/* Right Dark Output */}
              <div className="relative bg-[#0a0a0a] p-6 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-black uppercase tracking-[0.12em] text-[var(--accent)]">
                    2 · BRIEFREADY OUTPUT · EVIDENCELOCK
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="border-2 border-[var(--accent)] px-2 py-0.5 font-mono text-[10px] font-black text-[var(--accent)]">
                      {activeSample.slots.filter((slot) => slot.status === "confirmed").length} / {activeSample.slots.length}
                    </span>
                    <span className="bg-[var(--accent)] px-2 py-0.5 font-mono text-[10px] font-black text-[#24283a]">
                      Sample review
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {activeSample.slots.map((slot) => (
                    <div
                      key={slot.key}
                      className={`border-2 p-3 ${
                        slot.status === "missing"
                          ? "border-[#d40924] bg-[#3a293a] missing-stripes"
                          : slot.status === "partial"
                          ? "border-[#f99c00] bg-[#392e2f]"
                          : "border-[var(--accent)]/70 bg-[#2a2d42]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-black uppercase tracking-[0.1em] text-[var(--accent)]">
                          {slot.key}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 font-mono text-[9px] font-black uppercase ${
                            slot.status === "missing"
                              ? "bg-[#d40924] text-white"
                              : slot.status === "partial"
                              ? "bg-[#f99c00] text-[#24283a]"
                              : "bg-[var(--accent)] text-[#24283a]"
                          }`}
                        >
                          {slot.status === "missing"
                            ? "MISSING"
                            : slot.status === "partial"
                            ? "UNCLEAR"
                            : "OK"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-medium text-[#f8f9f5]">
                        {slot.text}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tilted Yellow Unlock Card */}
                <div className="mt-5 border-2 border-[#292d43] bg-[var(--accent)] p-4 text-center text-[#24283a] shadow-brutal">
                  <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em]">
                    SCOPEIQ + CLARITYLOOP READY
                  </p>
                  <button
                    type="button"
                    onClick={() => window.location.assign(samplePath)}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 border-2 border-[#292d43] bg-[#24283a] px-4 py-2.5 text-xs font-black uppercase tracking-[0.1em] text-[var(--accent)] brutal-press"
                  >
                    <span>OPEN IN WORKSPACE →</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => window.location.assign(startPath)}
                className="inline-flex items-center gap-2 border-2 border-[#292d43] bg-[#24283a] px-8 py-4 text-xs font-black uppercase tracking-[0.12em] text-[var(--accent)] shadow-brutal brutal-press"
              >
                <span>RUN THIS ON YOUR OWN CLIENT EMAIL, FREE</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#58546a]">
                NO CREDIT CARD · EPHEMERAL SESSION · FULL UNDO
              </p>
            </div>
          </div>
        </section>

        {/* 3. Heuristic Quick-Score Preview */}
        <section className="border-b-2 border-[#292d43] bg-[#f8f9f5] py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="border-4 border-[#292d43] bg-white p-6 shadow-brutal-lg sm:p-8">
              <h2 className="text-2xl font-black uppercase leading-tight tracking-[-0.03em] sm:text-3xl">
                <span className="bg-[var(--accent)] px-2 py-0.5">
                  Paste a real client message.
                </span>{" "}
                See the gaps.
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#58546a]">
                Instant browser check for vague wording and missing decisions.
                Full EvidenceLock quote offsets and ScopeIQ comparisons open in
                your workspace.
              </p>

              <textarea
                rows={4}
                value={quickInput}
                onChange={(e) => {
                  setQuickInput(e.target.value);
                  setQuickResult(null);
                }}
                aria-label="Client request for quick check"
                maxLength={5000}
                placeholder="Hey, we need a website, nothing crazy. Maybe 5 pages. Budget is tight. Can you start ASAP?"
                className="mt-4 w-full border-2 border-[#292d43] bg-[#f8f9f5] p-4 text-sm text-[#24283a] placeholder:text-[#6b7280]"
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs font-bold uppercase text-[#58546a]">
                  {quickInput.trim().length} CHARACTERS · 20+ TO PREVIEW
                </span>
                <button
                  type="button"
                  disabled={quickInput.trim().length < 20}
                  onClick={handleQuickScore}
                  className="inline-flex items-center gap-2 border-2 border-[#292d43] bg-[var(--accent)] px-5 py-3 text-xs font-black uppercase tracking-[0.1em] text-[#24283a] shadow-brutal-sm brutal-press disabled:cursor-not-allowed disabled:bg-[#d1d5db] disabled:text-[#4b5563] disabled:shadow-none"
                >
                  <span>Check this message</span>
                </button>
              </div>

              {quickResult && (
                <div className="mt-5 grid gap-3 border-t-2 border-[#292d43] pt-5 sm:grid-cols-2">
                  <div className="border-2 border-[#292d43] bg-[#fffbeb] p-3">
                    <p className="font-mono text-[11px] font-black uppercase text-[#925f0d]">
                      Vague wording ({quickResult.vague.length})
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#24283a]">
                      {quickResult.vague.length > 0
                        ? quickResult.vague.map((w) => `“${w}”`).join(", ")
                        : "None of the common vague buzzwords flagged."}
                    </p>
                  </div>
                  <div className="border-2 border-[#292d43] bg-[#fef2f2] p-3">
                    <p className="font-mono text-[11px] font-black uppercase text-[#d40924]">
                      Details to check ({quickResult.missing.length})
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#24283a]">
                      {quickResult.missing.join(" · ")}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Full-Bleed Acid-Yellow HOW IT WORKS */}
        <section
          id="how-it-works"
          className="border-b-2 border-[#292d43] bg-[var(--accent)] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <h2 className="text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                HOW IT{" "}
                <span className="inline-block border-4 border-[#292d43] bg-white px-3 py-1 shadow-brutal">
                  WORKS
                </span>
              </h2>
              <div className="max-w-md border-2 border-[#292d43] bg-[#24283a] px-5 py-4 text-right font-mono text-xs font-black uppercase tracking-[0.1em] text-white shadow-brutal">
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
                  className="border-4 border-[#292d43] bg-white p-6 shadow-brutal-lg"
                >
                  <span className="inline-block bg-[#24283a] px-3 py-1 font-mono text-sm font-black text-[var(--accent)] shadow-brutal-sm">
                    {card.num}
                  </span>

                  <h3 className="mt-6 border-2 border-[#292d43] bg-[var(--accent)] px-4 py-3 text-xl font-black uppercase tracking-[-0.02em]">
                    {card.title}
                  </h3>

                  <hr className="my-5 border-t-2 border-[#292d43]" />

                  <p className="text-sm leading-6 text-[#58546a]">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Document Showcase + 2x2 Feature Grid */}
        <section className="border-b-2 border-[#292d43] bg-[#f8f9f5] py-16 lg:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[.85fr_1.15fr] lg:px-10">
            {/* Left Document Mockup */}
            <div className="relative">
              <div className="relative border-4 border-[#292d43] bg-white p-6 shadow-brutal-brand-lg">
                <div className="flex items-center justify-between border-b-2 border-[#292d43] pb-4">
                  <span className="font-mono text-lg font-black uppercase">
                    FINAL_BRIEF.MD
                  </span>
                  <span className="border-2 border-[#292d43] bg-[var(--accent)] px-2.5 py-1 font-mono text-[10px] font-black uppercase">
                    READY TO SHARE
                  </span>
                </div>

                <div className="mt-5">
                  <span className="inline-block bg-[#24283a] px-2.5 py-1 font-mono text-[10px] font-black uppercase text-white">
                    ✓ DELIVERABLES CHECKLIST
                  </span>
                  <div className="mt-3 space-y-2 border-l-4 border-[#292d43] pl-3 text-xs font-semibold text-[#24283a]">
                    <p>☑ Responsive bakery website</p>
                    <p>☑ Online order request form</p>
                    <p>☐ Test order reaches the owner</p>
                  </div>
                </div>

                <div className="mt-6 border-t-2 border-dashed border-[#292d43] pt-4">
                  <span className="inline-block border-2 border-[#292d43] bg-[#d40924] px-2.5 py-1 font-mono text-[10px] font-black uppercase text-white">
                    EXPLICITLY EXCLUDED
                  </span>
                  <ul className="mt-3 space-y-1 text-xs font-bold text-[#d40924]">
                    <li>- Online payment gateway (client excluded)</li>
                    <li>- Unverified AI claims (downgraded)</li>
                  </ul>
                </div>

                <div className="mt-6 bg-[#24283a] px-4 py-3 font-mono text-[11px] font-black uppercase tracking-[0.1em] text-[var(--accent)]">
                  Sample brief output
                </div>
              </div>
            </div>

            {/* Right Creative Content */}
            <div>
              <h2 className="text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] sm:text-5xl">
                You are a{" "}
                <span className="inline-block border-4 border-[#292d43] bg-[var(--accent)] px-2.5 py-0.5 shadow-brutal-sm">
                  builder.
                </span>
                <br />
                Not a mind reader.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-[1.65] text-[#58546a]">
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
                      className="border-2 border-[#292d43] bg-white p-5 shadow-brutal"
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center border-2 border-[#292d43] bg-[var(--accent)]">
                        <Icon className="h-4 w-4 text-[#24283a]" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-sm font-black uppercase tracking-tight">
                        {tool.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-5 text-[#58546a]">
                        {tool.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 6. Dark Results Section */}
        <section
          id="results"
          className="border-b-2 border-[#292d43] bg-[#24283a] py-16 text-white lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="text-center">
              <span className="inline-block border-2 border-white bg-[var(--accent)] px-3 py-1 font-mono text-[11px] font-black uppercase tracking-[0.14em] text-[#24283a]">
                WHAT YOU GET
              </span>
              <h2 className="mt-5 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] sm:text-6xl">
                FROM CHAOS TO
                <br />
                <span className="text-[var(--accent)]">CLEAR BRIEF.</span>
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  metric: "Source",
                  tag: "QUOTE VERIFIED",
                  desc: "Every confirmed item maps back to an exact substring in the client request. Unsupported claims are downgraded.",
                },
                {
                  metric: "2-WAY",
                  tag: "SCOPEIQ PREVIEW",
                  desc: "See deliverables added, exclusions, and unlocked follow-up questions before committing to an option.",
                },
                {
                  metric: "UNDO",
                  tag: "CLARITYLOOP TRAIL",
                  desc: "Record real client replies with provenance tags and restore any prior snapshot in one click.",
                },
              ].map((card) => (
                <div
                  key={card.tag}
                  className="flex flex-col justify-between border-4 border-[#292d43] bg-white p-6 text-[#24283a] shadow-brutal-brand-lg"
                >
                  <div>
                    <p className="text-5xl font-black tracking-[-0.04em]">
                      {card.metric}
                    </p>
                    <span className="mt-3 inline-block border-2 border-[#292d43] bg-[var(--accent)] px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-[0.1em]">
                      {card.tag}
                    </span>
                    <p className="mt-4 text-sm leading-6 text-[#58546a]">
                      {card.desc}
                    </p>
                  </div>

                  <div className="mt-6 border-t-2 border-[#292d43] pt-4">
                    <button
                      type="button"
                      onClick={() => window.location.assign(startPath)}
                      className="font-mono text-xs font-black uppercase tracking-[0.1em] text-[#24283a] hover:underline"
                    >
                      START FREE →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. FAQ Section */}
        <section
          id="faq"
          className="border-b-2 border-[#292d43] bg-[#f8f9f5] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-4xl font-black uppercase tracking-[-0.04em] sm:text-5xl">
                GOT{" "}
                <span className="inline-block border-4 border-[#292d43] bg-[var(--accent)] px-3 py-1 shadow-brutal-sm">
                  QUESTIONS?
                </span>
              </h2>
              <p className="mt-4 text-sm text-[#58546a]">
                Everything about how EvidenceLock, ScopeIQ, and ClarityLoop
                keep your brief honest.
              </p>
            </div>

            <div className="mt-10 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="border-4 border-[#292d43] bg-white shadow-brutal"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-black uppercase tracking-tight"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t-2 border-[#292d43] bg-[#f8f9f5] px-5 py-4 text-sm leading-6 text-[#58546a]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Final Dark CTA Banner */}
        <section className="relative overflow-hidden bg-[#24283a] py-20 text-center text-white">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-[180px] font-black uppercase tracking-tighter text-white/[0.04] select-none"
          >
            SCOPE
          </span>
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-5xl font-black uppercase leading-[0.88] tracking-[-0.04em] sm:text-7xl">
              STOP
              <br />
              <span className="my-2 inline-block border-4 border-white bg-[var(--accent)] px-4 py-1 text-[#24283a]">
                GUESSING.
              </span>
              <br />
              START SHIPPING.
            </h2>
            <p className="mx-auto mt-6 max-w-lg text-sm leading-6 text-[#c5c1cf]">
              Turn messy client messages into quote-verified briefs, explore
              what-if scope trade-offs, and keep every decision backed by
              evidence.
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => window.location.assign(startPath)}
                className="inline-flex items-center gap-3 border-4 border-[#292d43] bg-[var(--accent)] px-9 py-5 text-lg font-black uppercase tracking-[0.06em] text-[#24283a] shadow-brutal-brand brutal-press"
              >
                <span>LAUNCH WORKSPACE</span>
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-6 font-mono text-[11px] font-bold uppercase text-[#c5c1cf]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                EVIDENCE-LED
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                PRIVATE IN-MEMORY
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                FULL UNDO TRAIL
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Dark Footer */}
      <footer className="border-t border-[#262626] bg-[#24283a] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-10">
          <div className="md:col-span-2">
            <BrandLogo
              dark
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            />
            <p className="mt-4 max-w-sm text-xs leading-6 text-[#c5c1cf]">
              Evidence-led project clarity for freelancers and small teams. No
              permanent database or raw-message logs by default.
            </p>
          </div>

          <div>
            <p className="font-mono text-xs font-black uppercase tracking-[0.12em] text-[var(--accent)]">
              MODULES
            </p>
            <ul className="mt-3 space-y-2 font-mono text-xs uppercase text-[#d1d5db]">
              <li>
                <button
                  type="button"
                  onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
                  className="hover:text-[var(--accent)]"
                >
                  EvidenceLock
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
                  className="hover:text-[var(--accent)]"
                >
                  ScopeIQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
                  className="hover:text-[var(--accent)]"
                >
                  ClarityLoop
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs font-black uppercase tracking-[0.12em] text-[var(--accent)]">
              WORKSPACE
            </p>
            <ul className="mt-3 space-y-2 font-mono text-xs uppercase text-[#d1d5db]">
              <li>
                <button
                  type="button"
                  onClick={() => window.location.assign(startPath)}
                  className="hover:text-[var(--accent)]"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => window.location.assign("/auth?mode=signup")}
                  className="hover:text-[var(--accent)]"
                >
                  Create Workspace
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" })}
                  className="hover:text-[var(--accent)]"
                >
                  FAQ
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#262626]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 font-mono text-[11px] uppercase tracking-[0.1em] text-[#c5c1cf] sm:px-6 lg:px-10">
            <span>© 2026 BRIEFREADY · ALL RIGHTS RESERVED</span>
            <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              BUILT FOR PEOPLE WHO BUILD
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
