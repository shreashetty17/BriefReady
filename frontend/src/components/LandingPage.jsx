import React, { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ClipboardList,
  FileText,
  MessageSquare,
  ScanSearch,
} from "lucide-react";
import { REVIEW_EXAMPLES } from "../reviewExamples.js";
import BrandLogo from "./BrandLogo.jsx";
import "./landing.css";

const WORKFLOW = [
  { title: "Add a request", icon: MessageSquare, text: "Paste the client’s message as you received it." },
  { title: "Check what’s clear", icon: ScanSearch, text: "See the source for each requirement and find the missing details." },
  { title: "Answer open questions", icon: ClipboardList, text: "Record client replies and compare how different choices affect scope." },
  { title: "Share the brief", icon: FileText, text: "Edit the checklist and copy the brief to send to your client." },
];

export default function LandingPage({ isAuthenticated = false }) {
  const [exampleId, setExampleId] = useState(REVIEW_EXAMPLES[0].id);
  const example = REVIEW_EXAMPLES.find((entry) => entry.id === exampleId);
  const startPath = isAuthenticated ? "/request" : "/demo";
  const exampleUrl = `${startPath}?example=${example.id}`;
  const evidenceStart = example.request.indexOf(example.evidence);
  const evidenceEnd = evidenceStart + example.evidence.length;

  return (
    <div className="launch">
      <header className="launch-header">
        <div className="launch-shell launch-nav">
          <BrandLogo onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
          <nav aria-label="Account" className="launch-account">
            {isAuthenticated ? (
              <a href="/dashboard" className="launch-button launch-button-primary">Open workspace</a>
            ) : (
              <>
                <a href="/auth" className="launch-nav-link">Sign in</a>
                <a href="/auth?mode=signup" className="launch-nav-link">Sign up</a>
                <a href="/demo" className="launch-button launch-button-primary">Try demo</a>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="launch-hero">
          <div className="launch-shell launch-hero-layout">
            <div className="launch-intro">
              <p className="launch-eyebrow">Project briefs for freelancers and small teams</p>
              <h1>Clear scope.<br /><em>Better briefs.</em></h1>
              <p className="launch-description">
                Turn a client’s message into a brief you can share. See what’s agreed, ask about what’s missing,
                and understand how each answer changes the work.
              </p>
              <div className="launch-actions">
                <a href={isAuthenticated ? startPath : exampleUrl} className="launch-button launch-button-primary">
                  {isAuthenticated ? "Review a project" : "Try the sample review"}
                  <ArrowRight size={18} aria-hidden="true" />
                </a>
                <a href="#how-it-works" className="launch-text-link">
                  See how it works <ArrowDown size={15} aria-hidden="true" />
                </a>
              </div>
            </div>

            <section className="launch-workbench" aria-labelledby="example-heading">
              <div className="launch-workbench-header">
                <h2 id="example-heading">Explore a sample review</h2>
                <span>Interactive preview</span>
              </div>
              <div className="launch-samples" role="group" aria-label="Example projects">
                {REVIEW_EXAMPLES.map((entry) => (
                  <button key={entry.id} type="button" aria-pressed={entry.id === exampleId} onClick={() => setExampleId(entry.id)}>
                    {entry.tab}
                  </button>
                ))}
              </div>
              <div className="launch-review" aria-live="polite">
                <div className="launch-original">
                  <p>Client message</p>
                  <blockquote>
                    {example.request.slice(0, evidenceStart)}
                    <mark>{example.evidence}</mark>
                    {example.request.slice(evidenceEnd)}
                  </blockquote>
                </div>
                <div className="launch-results">
                  <div className="launch-result">
                    <Check size={18} aria-hidden="true" />
                    <div><span>Confirmed requirement</span><p>{example.confirmed}</p></div>
                  </div>
                  <div className="launch-result launch-result-open">
                    <MessageSquare size={17} aria-hidden="true" />
                    <div><span>Question to ask</span><p>{example.question}</p></div>
                  </div>
                </div>
              </div>
              <div className="launch-workbench-footer">
                <a href={exampleUrl} className="launch-preview-link">
                  Review this request <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
            </section>
          </div>
        </section>

        <section id="how-it-works" className="launch-shell launch-process">
          <div className="launch-process-header">
            <p className="launch-eyebrow">How it works</p>
            <h2>From message to brief in four steps.</h2>
          </div>
          <ol className="launch-steps">
            {WORKFLOW.map(({ title, icon: Icon, text }) => (
              <li key={title}>
                <Icon size={22} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="launch-bottom">
            <h2>Have a client request to review?</h2>
            <a href={startPath} className="launch-button launch-button-primary">
              {isAuthenticated ? "Start a review" : "Open the demo"}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      <footer className="launch-footer">
        <div className="launch-shell">
          <BrandLogo compact onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
        </div>
      </footer>
    </div>
  );
}
