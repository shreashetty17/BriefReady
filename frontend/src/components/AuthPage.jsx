import React, { useState } from "react";
import { supabase } from "../supabase.js";
import {
  ArrowRight,
  ChevronRight,
  KeyRound,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";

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
  const [busy, setBusy] = useState(false);

  const isSignUp = mode === "signup";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!supabase) {
      setError("Account access is unavailable until Supabase is configured.");
      return;
    }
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

    const credentials = { email: email.trim(), password };
    setBusy(true);
    try {
      const { data, error: authError } = isSignUp
        ? await supabase.auth.signUp({
            ...credentials,
            options: {
              data: { full_name: name.trim() },
              emailRedirectTo: new URL("/workspace", window.location.origin).href,
            },
          })
        : await supabase.auth.signInWithPassword(credentials);
      if (authError) throw authError;
      if (data.session) {
        onAuthenticated();
      } else {
        setNotice("Check your email to confirm your account.");
      }
    } catch (failure) {
      setError(failure.message || "Account access failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-enter grid min-h-screen bg-[var(--cream)] lg:grid-cols-[.9fr_1.1fr]">
      {/* Left Dark Forest Panel */}
      <aside className="relative hidden overflow-hidden bg-[var(--forest-dark)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#4f9872]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#e7a33e]/10 blur-3xl" />

        {/* Brand */}
        <button
          type="button"
          aria-label="BriefReady home"
          onClick={onBackHome}
          className="relative flex items-center gap-3 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <span className="h-3 w-3 rounded-full border-2 border-white" />
          </span>
          <span className="font-semibold tracking-[-0.03em]">
            <span className="text-white">Brief</span>
            <span className="text-[#b8dfbd]">Ready</span>
          </span>
        </button>

        {/* Center Showcase */}
        <div className="relative max-w-lg">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
            <ShieldCheck className="h-7 w-7 text-[#b8dfbd]" aria-hidden="true" />
          </div>

          <h1 className="text-5xl font-semibold leading-[1.04] tracking-[-0.06em]">
            Make the unknown visible.
          </h1>
          <p className="mt-5 text-base leading-7 text-[#c1d2c6]">
            Your project workspace for the moment between “sounds good” and “let’s build.”
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold tracking-[-0.04em] text-white">3</p>
              <p className="mt-1 text-xs font-medium text-[#c1d2c6]">clarity modules</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-2xl font-semibold tracking-[-0.04em] text-white">0</p>
              <p className="mt-1 text-xs font-medium text-[#c1d2c6]">assumptions made</p>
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
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--forest)]">
              Your workspace
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[var(--ink)]">
              {isSignUp ? "Start with clarity." : "Welcome back."}
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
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
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isSignUp && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
                >
                  Your name
                </label>
                <div className="relative">
                  <UserRound
                    className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Shrea Shetty"
                    className="w-full rounded-xl border border-[var(--line)] bg-white py-3 pl-10 pr-4 text-sm text-[var(--ink)] placeholder:text-[#96a19a]"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--muted)]"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="w-full rounded-xl border border-[var(--line)] bg-white py-3 pl-10 pr-4 text-sm text-[var(--ink)] placeholder:text-[#96a19a]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
              >
                Password
              </label>
              <div className="relative">
                <KeyRound
                  className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--muted)]"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignUp ? "At least 8 characters" : "Your password"}
                  className="w-full rounded-xl border border-[var(--line)] bg-white py-3 pl-10 pr-4 text-sm text-[var(--ink)] placeholder:text-[#96a19a]"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#e8c1be] bg-[var(--rose-soft)] px-3.5 py-2.5 text-xs font-medium text-[#7f2d29]"
              >
                {error}
              </div>
            )}

            {notice && <p role="status" className="text-sm text-[var(--forest)]">{notice}</p>}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--forest)] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#25624a]/15 transition hover:bg-[var(--forest-dark)]"
            >
              <span>
                {busy ? "Please wait…" : isSignUp ? "Create my workspace" : "Sign in to BriefReady"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <button
            type="button"
            onClick={onBackHome}
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--ink)]"
          >
            <ChevronRight className="h-3.5 w-3.5 rotate-180" aria-hidden="true" />
            <span>Back to home</span>
          </button>
        </div>
      </main>
    </div>
  );
}
