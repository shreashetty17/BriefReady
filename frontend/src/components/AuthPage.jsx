import React, { useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  KeyRound,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { supabase } from "../supabase.js";
import BrandLogo from "./BrandLogo.jsx";

export default function AuthPage({
  initialMode = "signin",
  onBackHome,
  onAuthenticated,
}) {
  const [mode, setMode] = useState(initialMode); // "signin" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isSignUp = mode === "signup";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (isSignUp && !name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (isSignUp && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const credentials = { email: email.trim(), password };
      const { data, error: failure } = isSignUp
        ? await supabase.auth.signUp({
            ...credentials,
            options: {
              data: { full_name: name.trim() },
              emailRedirectTo: new URL("/dashboard", window.location.origin).href,
            },
          })
        : await supabase.auth.signInWithPassword(credentials);
      if (failure) throw failure;
      if (data.session) onAuthenticated();
      else setNotice("Check your email to confirm your account.");
    } catch (failure) {
      setError(failure.message || "Account access failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen text-[var(--ink)]">
      <div className="page-enter grid min-h-screen bg-[var(--cream)] lg:grid-cols-[.9fr_1.1fr]">
        {/* Left Dark Forest Panel */}
        <aside className="relative hidden overflow-hidden bg-[var(--forest-dark)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#4f9872]/20 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#e7a33e]/10 blur-3xl" />

          {/* Brand */}
          <div className="relative">
            <BrandLogo dark onClick={onBackHome} />
          </div>

          {/* Center Showcase */}
          <div className="relative max-w-lg">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
              <ShieldCheck className="h-7 w-7 text-[#b8dfbd]" aria-hidden="true" />
            </div>

            <h1 className="text-5xl font-semibold leading-[1.04] tracking-[-0.06em]">
              Make the unknown visible.
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-[#c1d2c6]">
              Your project workspace for the moment between “sounds good” and “let’s build.”
            </p>

            <div className="mt-10 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-semibold">3</p>
                <p className="mt-1 text-xs text-[#b6c9bc]">clarity modules</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-semibold">0</p>
                <p className="mt-1 text-xs text-[#b6c9bc]">assumptions made</p>
              </div>
            </div>
          </div>

          {/* Bottom Caption */}
          <p className="relative text-xs text-[#9fb8a6]">
            Private workspace · built for small teams
          </p>
        </aside>

        {/* Right Form Panel */}
        <main className="flex items-center justify-center px-6 py-10">
          <div className="w-full max-w-md">
            {/* Mobile-only Logo Header */}
            <div className="mb-10 lg:hidden">
              <BrandLogo onClick={onBackHome} />
            </div>

            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
                Your workspace
              </p>
              <h2 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">
                {isSignUp ? "Start with clarity." : "Welcome back."}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                {isSignUp
                  ? "Create a private space for every project you scope."
                  : "Sign in to pick up where you left off."}
              </p>
            </div>

            {/* Segmented Tab Switcher */}
            <div className="mb-6 flex rounded-xl bg-[#e9eee8] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError("");
                  setNotice("");
                }}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  !isSignUp
                    ? "bg-white text-[var(--ink)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                  setNotice("");
                }}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  isSignUp
                    ? "bg-white text-[var(--ink)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                Create account
              </button>
            </div>

            {/* Form */}
            {!supabase && (
              <div className="space-y-3 text-sm">
                <p>Demo mode. Briefs are kept in this browser tab.</p>
                <button type="button" className="font-semibold underline" onClick={() => onAuthenticated({ name: "Demo visitor" })}>
                  Continue to demo
                </button>
              </div>
            )}
            {supabase && <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {isSignUp && (
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">
                    Your name
                  </span>
                  <div className="relative">
                    <UserRound
                      className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--muted)]"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Shrea Shetty"
                      className="w-full rounded-xl border border-[var(--line)] bg-white px-10 py-3 text-sm text-[var(--ink)] placeholder:text-[#96a19a]"
                    />
                  </div>
                </label>
              )}

              <label className="block">
                <span className="mb-2 block text-sm font-semibold">
                  Email address
                </span>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@studio.com"
                    className="w-full rounded-xl border border-[var(--line)] bg-white px-10 py-3 text-sm text-[var(--ink)] placeholder:text-[#96a19a]"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold">
                  Password
                </span>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type="password"
                    minLength={6}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full rounded-xl border border-[var(--line)] bg-white px-10 py-3 text-sm text-[var(--ink)] placeholder:text-[#96a19a]"
                  />
                </div>
              </label>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#f0c7c3] bg-[var(--rose-soft)] px-4 py-3 text-sm text-[#984640]"
                >
                  {error}
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  className="rounded-xl border border-[#cfe3d0] bg-[var(--sage)] px-4 py-3 text-sm text-[var(--forest-dark)]"
                >
                  {notice}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[var(--forest)] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--forest-dark)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? "Opening workspace…"
                    : isSignUp
                    ? "Create my workspace"
                    : "Sign in to BriefReady"}
                </span>
                <ArrowRight className="ml-2 inline h-4 w-4" aria-hidden="true" />
              </button>
            </form>}

            <button
              type="button"
              onClick={onBackHome}
              className="mt-7 flex w-full items-center justify-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <ChevronRight className="h-4 w-4 rotate-180" aria-hidden="true" />
              <span>Back to home</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
