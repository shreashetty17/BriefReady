import React, { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  GitCompare,
  LockKeyhole,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import BrandLogo from "./BrandLogo.jsx";

const DEMO_SAMPLES = [
  {
    id: "bakery",
    tabLabel: "01 · BAKERY · ONLINE ORDERING",
    rawText:
      "Build a modern website for my bakery with online ordering. I need it ASAP.",
    chars: 74,
    words: 14,
    score: "4 / 6",
    confidence: "NEEDS CLARITY",
    slots: [
      { key: "PROJECT GOAL", status: "confirmed", text: "Website for bakery" },
      { key: "ORDERING", status: "confirmed", text: "Online ordering requested" },
      { key: "PAYMENT", status: "missing", text: "NOT MENTIONED" },
      { key: "TIMELINE", status: "partial", text: "Vague term: “ASAP”" },
      { key: "STYLE", status: "partial", text: "Vague term: “modern”" },
      { key: "COMPLETION", status: "missing", text: "NOT MENTIONED" },
    ],
  },
  {
    id: "negation",
    tabLabel: "02 · NEGATIVE CONSTRAINT",
    rawText:
      "Build a bakery website with online ordering. No online payments, just an order form.",
    chars: 85,
    words: 15,
    score: "5 / 6",
    confidence: "CONSTRAINT KEPT",
    slots: [
      { key: "PROJECT GOAL", status: "confirmed", text: "Bakery website" },
      { key: "ORDERING", status: "confirmed", text: "Order form only" },
      { key: "PAYMENT", status: "confirmed", text: "EXCLUDED: No online payments" },
      { key: "TIMELINE", status: "missing", text: "NOT MENTIONED" },
      { key: "PAGES", status: "missing", text: "NOT MENTIONED" },
      { key: "COMPLETION", status: "missing", text: "NOT MENTIONED" },
    ],
  },
  {
    id: "conflict",
    tabLabel: "03 · CONFLICTING PAGES",
    rawText:
      "Make it fast, ASAP. Build a website with three pages and five pages for my catering studio.",
    chars: 93,
    words: 17,
    score: "2 / 6",
    confidence: "CONTRADICTION",
    slots: [
      { key: "PROJECT GOAL", status: "confirmed", text: "Catering studio website" },
      { key: "PAGES", status: "partial", text: "CONFLICT: “three” vs “five”" },
      { key: "SPEED TARGET", status: "partial", text: "Vague term: “fast”" },
      { key: "TIMELINE", status: "partial", text: "Vague term: “ASAP”" },
      { key: "BUDGET", status: "missing", text: "NOT MENTIONED" },
      { key: "COMPLETION", status: "missing", text: "NOT MENTIONED" },
    ],
  },
];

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
    a: "No. BriefReady uses ephemeral in-memory session state with no permanent database or raw-message logs by default, and treats embedded instructions inside client messages strictly as data.",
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
      "Handover acceptance criteria",
    ].filter(Boolean),
  };
}

export default function LandingPage({
  onNavigateAuth,
  isAuthenticated = false,
}) {
  const [selectedSampleId, setSelectedSampleId] = useState("bakery");
  const [quickInput, setQuickInput] = useState("");
  const [quickResult, setQuickResult] = useState(null);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const activeSample =
    DEMO_SAMPLES.find((s) => s.id === selectedSampleId) || DEMO_SAMPLES[0];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleQuickScore = () => {
    if (quickInput.trim().length < 20) return;
    setQuickResult(runQuickHeuristic(quickInput.trim()));
  };

  return (
    <div className="min-h-screen bg-[#f3f6fc] text-[#0b132b] page-enter">
      {/* Fixed Top Navbar */}
      <header className="sticky top-0 z-40 h-20 border-b-4 border-[#0b132b] bg-[#f3f6fc] shadow-brutal-sm">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          <BrandLogo
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          />

          <div className="flex items-center gap-4 lg:gap-6">
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-6 text-xs font-extrabold uppercase tracking-[0.1em] text-[#0b132b] md:flex"
            >
              <button
                type="button"
                onClick={() => scrollToSection("how-it-works")}
                className="underline-offset-4 hover:text-[#2448e8] hover:underline"
              >
                How it works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("try-it")}
                className="underline-offset-4 hover:text-[#2448e8] hover:underline"
              >
                Live demo
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("results")}
                className="underline-offset-4 hover:text-[#2448e8] hover:underline"
              >
                Results
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("faq")}
                className="underline-offset-4 hover:text-[#2448e8] hover:underline"
              >
                FAQ
              </button>
            </nav>

            <span
              className="hidden h-6 w-[2px] bg-[#0b132b] md:block"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={() => onNavigateAuth("signin")}
              className="hidden text-xs font-extrabold uppercase tracking-[0.1em] text-[#0b132b] underline-offset-4 hover:text-[#2448e8] hover:underline sm:block"
            >
              {isAuthenticated ? "Workspace" : "Log in"}
            </button>

            <button
              type="button"
              onClick={() => onNavigateAuth("signin")}
              className="inline-flex items-center gap-1.5 border-2 border-[#0b132b] bg-[#2ee59d] px-4 py-2.5 text-xs font-black uppercase tracking-[0.08em] text-[#0b132b] shadow-brutal-sm brutal-press hover:bg-[#22d38d]"
            >
              <span>{isAuthenticated ? "Open App" : "Start free"}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 1. Hero Section */}
        <section className="bg-brutal-grid border-b-8 border-[#0b132b]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_.85fr] lg:px-10 lg:py-20">
            {/* Left Copy */}
            <div>
              <div className="mb-6 inline-flex items-center gap-2.5 border-2 border-[#0b132b] bg-white px-3.5 py-2 text-[11px] font-black uppercase tracking-[0.12em] shadow-brutal-sm">
                <span className="h-2.5 w-2.5 bg-[#2448e8]" />
                <span>For freelancers &amp; teams tired of guessing</span>
              </div>

              <h1 className="text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] text-[#0b132b] sm:text-6xl lg:text-[72px]">
                <span className="block">Stop</span>
                <span className="my-1.5 inline-block -rotate-1 border-4 border-[#0b132b] bg-[#2ee59d] px-3 py-1 shadow-brutal">
                  underquoting
                </span>
                <span className="block">vague client</span>
                <span className="block">work.</span>
              </h1>

              <p className="mt-6 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#2448e8]">
                Messy request → EvidenceLock → ScopeIQ → ClarityLoop
              </p>

              <p className="mt-5 max-w-xl text-base leading-[1.65] text-[#475569] sm:text-lg">
                Paste the raw client message. BriefReady verifies every quote
                against the original words, previews what two answers could
                change, and turns open questions into a brief you can trust.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigateAuth("signin")}
                  className="inline-flex items-center gap-2 border-2 border-[#0b132b] bg-[#2ee59d] px-6 py-4 text-sm font-black uppercase tracking-[0.06em] text-[#0b132b] shadow-brutal brutal-press hover:bg-[#22d38d]"
                >
                  <span>Start free · review a brief</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection("how-it-works")}
                  className="inline-flex items-center gap-2 border-2 border-[#0b132b] bg-white px-5 py-4 text-sm font-black uppercase tracking-[0.06em] text-[#0b132b] shadow-brutal brutal-press"
                >
                  <span>See how it works</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-8 inline-block border-2 border-dashed border-[#2448e8] bg-white px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#2448e8]">
                Built by Neural Ninjas · Evidence-led scope clarity
              </div>

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-black uppercase tracking-[0.1em] text-[#0b132b]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#2448e8]" aria-hidden="true" />
                  Evidence-led
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LockKeyhole className="h-4 w-4 text-[#2448e8]" aria-hidden="true" />
                  Ephemeral memory
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GitCompare className="h-4 w-4 text-[#2448e8]" aria-hidden="true" />
                  What-if preview
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <RotateCcw className="h-4 w-4 text-[#2448e8]" aria-hidden="true" />
                  Full undo
                </span>
              </div>
            </div>

            {/* Right Browser Window Preview */}
            <div className="border-4 border-[#0b132b] bg-white shadow-brutal-lg">
              <div className="flex items-center justify-between border-b-4 border-[#0b132b] bg-[#0b132b] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 border border-white bg-[#ff3b5c]" />
                  <span className="h-3 w-3 border border-white bg-[#ffb703]" />
                  <span className="h-3 w-3 border border-white bg-[#2ee59d]" />
                </div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#2ee59d]">
                  BRIEFREADY.APP/REVIEW
                </span>
              </div>

              <div className="bg-[#f3f6fc] p-5">
                <div className="border-2 border-[#0b132b] bg-white p-4 shadow-brutal">
                  <div className="flex items-center justify-between border-b-2 border-[#0b132b] pb-3">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#2448e8]">
                        BAKERY WEBSITE · EVIDENCELOCK
                      </p>
                      <h2 className="mt-1 text-xl font-black uppercase tracking-tight">
                        Scope review
                      </h2>
                    </div>
                    <span className="border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-1 font-mono text-xs font-black text-[#0b132b]">
                      76% READY
                    </span>
                  </div>

                  <div className="mt-3 h-3 w-full border-2 border-[#0b132b] bg-[#f3f6fc]">
                    <div className="h-full w-[76%] border-r-2 border-[#0b132b] bg-[#2448e8]" />
                  </div>

                  <div className="mt-4 space-y-2">
                    {[
                      {
                        label: "Bakery website",
                        badge: "CONFIRMED",
                        cls: "bg-[#2ee59d] text-[#0b132b]",
                      },
                      {
                        label: "Online ordering",
                        badge: "CONFIRMED",
                        cls: "bg-[#2ee59d] text-[#0b132b]",
                      },
                      {
                        label: "Payment method",
                        badge: "NEEDS ANSWER",
                        cls: "bg-[#fff8e1] text-[#925f0d]",
                      },
                      {
                        label: "Delivery deadline",
                        badge: "MISSING",
                        cls: "bg-[#fff1f3] text-[#ff3b5c] missing-stripes",
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between border-2 border-[#0b132b] bg-white px-3 py-2.5"
                      >
                        <span className="text-xs font-bold uppercase tracking-wide">
                          {row.label}
                        </span>
                        <span
                          className={`border-2 border-[#0b132b] px-2 py-0.5 font-mono text-[10px] font-black ${row.cls}`}
                        >
                          {row.badge}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 border-2 border-[#0b132b] bg-[#0b132b] p-3.5 text-white">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#2ee59d]">
                      NEXT QUESTION · HIGH IMPACT
                    </p>
                    <p className="mt-1 text-xs font-semibold leading-5">
                      Should customers pay online or only submit an order form?
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive Live Demo */}
        <section
          id="try-it"
          className="bg-brutal-grid border-b-8 border-[#0b132b] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="mb-8 flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#2448e8]">
              <span>◢ LIVE PREVIEW · DEMO MODE</span>
              <span>[ 03 SAMPLE MESSAGES ]</span>
            </div>

            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-block border-2 border-[#0b132b] bg-[#2448e8] px-3 py-1 font-mono text-[11px] font-black uppercase tracking-[0.14em] text-white shadow-brutal-sm">
                SEE IT WORK · SAMPLE CLIENT MESSAGES
              </span>
              <h2 className="mt-4 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                Paste chaos.
                <br />
                Get a brief.
              </h2>
              <p className="mt-4 text-base leading-[1.65] text-[#475569]">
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
                    className={`border-2 border-[#0b132b] px-4 py-3 text-left font-mono text-xs font-black uppercase tracking-[0.06em] brutal-press ${
                      isActive
                        ? "bg-[#2ee59d] text-[#0b132b] shadow-brutal"
                        : "bg-white text-[#0b132b] hover:bg-[#e7eefb]"
                    }`}
                  >
                    {sample.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Split 2-Panel Workspace Preview */}
            <div className="mt-5 grid border-4 border-[#0b132b] bg-white shadow-brutal-lg lg:grid-cols-2">
              {/* Left Raw Input */}
              <div className="flex flex-col justify-between border-b-4 border-[#0b132b] bg-white p-6 lg:border-b-0 lg:border-r-4">
                <div>
                  <p className="font-mono text-xs font-black uppercase tracking-[0.12em] text-[#2448e8]">
                    1 · CLIENT MESSAGE · RAW INPUT
                  </p>
                  <div className="mt-4 min-h-[150px] border-2 border-[#0b132b] bg-[#f3f6fc] p-4 text-base font-medium leading-7 text-[#0b132b]">
                    “{activeSample.rawText}”
                  </div>
                  <div className="mt-3 flex items-center justify-between font-mono text-[11px] font-bold uppercase text-[#475569]">
                    <span>{activeSample.chars} CHARS</span>
                    <span>{activeSample.words} WORDS</span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-center gap-2 border-2 border-[#0b132b] bg-[#2ee59d] px-4 py-3 font-mono text-xs font-black uppercase tracking-[0.1em] text-[#0b132b] shadow-brutal-sm">
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  <span>EVIDENCELOCK ANALYSIS COMPLETE ✓</span>
                </div>
              </div>

              {/* Right Dark Navy Output */}
              <div className="relative bg-[#0b132b] p-6 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-black uppercase tracking-[0.12em] text-[#2ee59d]">
                    2 · BRIEFREADY OUTPUT · EVIDENCELOCK
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="border-2 border-[#2ee59d] px-2 py-0.5 font-mono text-[10px] font-black text-[#2ee59d]">
                      {activeSample.score}
                    </span>
                    <span className="bg-[#2448e8] px-2 py-0.5 font-mono text-[10px] font-black text-white">
                      {activeSample.confidence}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {activeSample.slots.map((slot) => (
                    <div
                      key={slot.key}
                      className={`border-2 p-3 ${
                        slot.status === "missing"
                          ? "border-[#ff3b5c] bg-[#1e1022] missing-stripes"
                          : slot.status === "partial"
                          ? "border-[#ffb703] bg-[#1a1929]"
                          : "border-[#2ee59d]/80 bg-[#111b36]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-black uppercase tracking-[0.1em] text-[#2ee59d]">
                          {slot.key}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 font-mono text-[9px] font-black uppercase ${
                            slot.status === "missing"
                              ? "bg-[#ff3b5c] text-white"
                              : slot.status === "partial"
                              ? "bg-[#ffb703] text-[#0b132b]"
                              : "bg-[#2ee59d] text-[#0b132b]"
                          }`}
                        >
                          {slot.status === "missing"
                            ? "MISSING"
                            : slot.status === "partial"
                            ? "UNCLEAR"
                            : "OK"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-medium text-[#f3f6fc]">
                        {slot.text}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tilted Mint Unlock Card */}
                <div className="mt-5 -rotate-1 border-2 border-[#0b132b] bg-[#2ee59d] p-4 text-center text-[#0b132b] shadow-brutal">
                  <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em]">
                    SCOPEIQ + CLARITYLOOP READY
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateAuth("signin")}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 border-2 border-[#0b132b] bg-[#0b132b] px-4 py-2.5 text-xs font-black uppercase tracking-[0.1em] text-[#2ee59d] brutal-press"
                  >
                    <span>OPEN IN WORKSPACE →</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => onNavigateAuth("signin")}
                className="inline-flex items-center gap-2 border-2 border-[#0b132b] bg-[#2448e8] px-8 py-4 text-xs font-black uppercase tracking-[0.12em] text-white shadow-brutal brutal-press hover:bg-[#1935b8]"
              >
                <span>RUN THIS ON YOUR OWN CLIENT EMAIL, FREE</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#475569]">
                NO CREDIT CARD · EPHEMERAL SESSION · FULL UNDO
              </p>
            </div>
          </div>
        </section>

        {/* 3. Heuristic Quick-Score Preview */}
        <section className="border-b-8 border-[#0b132b] bg-[#f3f6fc] py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="border-4 border-[#0b132b] bg-white p-6 shadow-brutal-lg sm:p-8">
              <h2 className="text-2xl font-black uppercase leading-tight tracking-[-0.03em] sm:text-3xl">
                <span className="bg-[#2ee59d] px-2 py-0.5">
                  Paste a real client message.
                </span>{" "}
                See the gaps.
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#475569]">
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
                placeholder="Hey, we need a website, nothing crazy. Maybe 5 pages. Budget is tight. Can you start ASAP?"
                className="mt-4 w-full border-2 border-[#0b132b] bg-[#f3f6fc] p-4 text-sm text-[#0b132b] placeholder:text-[#64748b]"
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs font-bold uppercase text-[#475569]">
                  {quickInput.trim().length} CHARACTERS · 20+ TO PREVIEW
                </span>
                <button
                  type="button"
                  disabled={quickInput.trim().length < 20}
                  onClick={handleQuickScore}
                  className="inline-flex items-center gap-2 border-2 border-[#0b132b] bg-[#2ee59d] px-5 py-3 text-xs font-black uppercase tracking-[0.1em] text-[#0b132b] shadow-brutal-sm brutal-press disabled:cursor-not-allowed disabled:bg-[#cbd5e1] disabled:text-[#64748b] disabled:shadow-none"
                >
                  <span>→ SCORE THIS MESSAGE</span>
                </button>
              </div>

              {quickResult && (
                <div className="mt-5 grid gap-3 border-t-2 border-[#0b132b] pt-5 sm:grid-cols-2">
                  <div className="border-2 border-[#0b132b] bg-[#fff8e1] p-3">
                    <p className="font-mono text-[11px] font-black uppercase text-[#925f0d]">
                      VAGUE TERMS DETECTED ({quickResult.vague.length})
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#0b132b]">
                      {quickResult.vague.length > 0
                        ? quickResult.vague.map((w) => `“${w}”`).join(", ")
                        : "None of the common vague buzzwords flagged."}
                    </p>
                  </div>
                  <div className="border-2 border-[#0b132b] bg-[#fff1f3] p-3">
                    <p className="font-mono text-[11px] font-black uppercase text-[#ff3b5c]">
                      MISSING DECISIONS ({quickResult.missing.length})
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#0b132b]">
                      {quickResult.missing.join(" · ")}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Full-Bleed Electric Cobalt HOW IT WORKS */}
        <section
          id="how-it-works"
          className="border-b-8 border-[#0b132b] bg-[#2448e8] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <h2 className="text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
                HOW IT{" "}
                <span className="inline-block -rotate-2 border-4 border-[#0b132b] bg-[#2ee59d] px-3 py-1 text-[#0b132b] shadow-brutal">
                  WORKS
                </span>
              </h2>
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
                  className="border-4 border-[#0b132b] bg-white p-6 shadow-brutal-lg"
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

        {/* 5. Document Showcase + 2x2 Feature Grid */}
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

        {/* 6. Dark Midnight Navy Results Section */}
        <section
          id="results"
          className="border-b-8 border-[#0b132b] bg-[#0b132b] py-16 text-white lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="text-center">
              <span className="inline-block border-2 border-white bg-[#2448e8] px-3 py-1 font-mono text-[11px] font-black uppercase tracking-[0.14em] text-white">
                WHAT YOU GET
              </span>
              <h2 className="mt-5 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] sm:text-6xl">
                FROM CHAOS TO
                <br />
                <span className="text-[#2ee59d]">CLEAR BRIEF.</span>
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  metric: "100%",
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
                  className="flex flex-col justify-between border-4 border-[#0b132b] bg-white p-6 text-[#0b132b] shadow-brutal-brand-lg"
                >
                  <div>
                    <p className="text-5xl font-black tracking-[-0.04em]">
                      {card.metric}
                    </p>
                    <span className="mt-3 inline-block border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-[0.1em]">
                      {card.tag}
                    </span>
                    <p className="mt-4 text-sm leading-6 text-[#475569]">
                      {card.desc}
                    </p>
                  </div>

                  <div className="mt-6 border-t-2 border-[#0b132b] pt-4">
                    <button
                      type="button"
                      onClick={() => onNavigateAuth("signin")}
                      className="font-mono text-xs font-black uppercase tracking-[0.1em] text-[#2448e8] hover:underline"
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
          className="border-b-8 border-[#0b132b] bg-[#f3f6fc] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-4xl font-black uppercase tracking-[-0.04em] sm:text-5xl">
                GOT{" "}
                <span className="inline-block -rotate-2 border-4 border-[#0b132b] bg-[#2ee59d] px-3 py-1 shadow-brutal-sm">
                  QUESTIONS?
                </span>
              </h2>
              <p className="mt-4 text-sm text-[#475569]">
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
                    className="border-4 border-[#0b132b] bg-white shadow-brutal"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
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
                      <div className="border-t-2 border-[#0b132b] bg-[#f3f6fc] px-5 py-4 text-sm leading-6 text-[#475569]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Final Dark Navy CTA Banner */}
        <section className="relative overflow-hidden bg-[#0b132b] py-20 text-center text-white">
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
              <span className="my-2 inline-block -rotate-1 border-4 border-white bg-[#2ee59d] px-4 py-1 text-[#0b132b]">
                GUESSING.
              </span>
              <br />
              START SHIPPING.
            </h2>
            <p className="mx-auto mt-6 max-w-lg text-sm leading-6 text-[#94a3b8]">
              Turn messy client messages into quote-verified briefs, explore
              what-if scope trade-offs, and keep every decision backed by
              evidence.
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigateAuth("signin")}
                className="inline-flex items-center gap-3 border-4 border-[#0b132b] bg-[#2ee59d] px-9 py-5 text-lg font-black uppercase tracking-[0.06em] text-[#0b132b] shadow-brutal-brand brutal-press hover:bg-[#22d38d]"
              >
                <span>LAUNCH WORKSPACE</span>
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-6 font-mono text-[11px] font-bold uppercase text-[#94a3b8]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#2ee59d]" aria-hidden="true" />
                EVIDENCE-LED
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#2ee59d]" aria-hidden="true" />
                PRIVATE IN-MEMORY
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#2ee59d]" aria-hidden="true" />
                FULL UNDO TRAIL
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Dark Navy Footer */}
      <footer className="border-t border-[#1e293b] bg-[#0b132b] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-10">
          <div className="md:col-span-2">
            <BrandLogo
              dark
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            />
            <p className="mt-4 max-w-sm text-xs leading-6 text-[#94a3b8]">
              Evidence-led project clarity for freelancers and small teams. No
              permanent database or raw-message logs by default.
            </p>
          </div>

          <div>
            <p className="font-mono text-xs font-black uppercase tracking-[0.12em] text-[#2ee59d]">
              MODULES
            </p>
            <ul className="mt-3 space-y-2 font-mono text-xs uppercase text-[#cbd5e1]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("how-it-works")}
                  className="hover:text-[#2ee59d]"
                >
                  EvidenceLock
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("how-it-works")}
                  className="hover:text-[#2ee59d]"
                >
                  ScopeIQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("how-it-works")}
                  className="hover:text-[#2ee59d]"
                >
                  ClarityLoop
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs font-black uppercase tracking-[0.12em] text-[#2ee59d]">
              WORKSPACE
            </p>
            <ul className="mt-3 space-y-2 font-mono text-xs uppercase text-[#cbd5e1]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateAuth("signin")}
                  className="hover:text-[#2ee59d]"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateAuth("signup")}
                  className="hover:text-[#2ee59d]"
                >
                  Create Workspace
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection("faq")}
                  className="hover:text-[#2ee59d]"
                >
                  FAQ
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#1e293b]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 font-mono text-[11px] uppercase tracking-[0.1em] text-[#94a3b8] sm:px-6 lg:px-10">
            <span>© 2026 BRIEFREADY · ALL RIGHTS RESERVED</span>
            <span className="inline-flex items-center gap-1.5 text-[#2ee59d]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              BUILT BY NEURAL NINJAS
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
