import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
    <div className="page-enter flex min-h-screen flex-col justify-between bg-brand-grid px-4 py-6 text-[#24283a] sm:px-8">
      {/* Top Left Brand */}
      <div className="flex items-center justify-between">
        <BrandLogo onClick={onBackHome} />
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 border-2 border-[#292d43] bg-white px-3.5 py-2 font-mono text-xs font-black uppercase tracking-[0.08em] shadow-brutal-sm brutal-press"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>
      </div>

      {/* Centered Crisp White Neo-Brutalist Card */}
      <main className="mx-auto my-10 w-full max-w-md border-4 border-[#292d43] bg-white p-7 shadow-brutal-lg sm:p-9">
        <span className="inline-block border-2 border-[#292d43] bg-[var(--accent)] px-2.5 py-1 font-mono text-[11px] font-black uppercase tracking-[0.12em]">
          {isSignUp ? "CREATE ACCOUNT" : "Sign in"}
        </span>

        <h1 className="mt-4 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] text-[#24283a]">
          {isSignUp ? "START FREE" : "WELCOME BACK"}
        </h1>
        <p className="mt-2.5 text-sm text-[#58546a]">
          {isSignUp
            ? "Create a private workspace for every brief you scope."
            : "Log in to continue where you left off."}
        </p>

        {/* Mode Switcher */}
        <div className="mt-6 grid grid-cols-2 border-2 border-[#292d43] bg-[#f8f9f5] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError("");
            }}
            className={`py-2 font-mono text-xs font-black uppercase tracking-[0.08em] transition ${
              !isSignUp
                ? "border-2 border-[#292d43] bg-[var(--accent)] text-[#24283a] shadow-brutal-sm"
                : "border-2 border-transparent text-[#58546a] hover:text-[#24283a]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            className={`py-2 font-mono text-xs font-black uppercase tracking-[0.08em] transition ${
              isSignUp
                ? "border-2 border-[#292d43] bg-[var(--accent)] text-[#24283a] shadow-brutal-sm"
                : "border-2 border-transparent text-[#58546a] hover:text-[#24283a]"
            }`}
          >
            Sign up
          </button>
        </div>

        {supabase && <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {isSignUp && (
            <label className="block">
              <span className="mb-1.5 block font-mono text-xs font-black uppercase tracking-[0.1em]">
                Your name
              </span>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Shrea Shetty"
                className="w-full border-2 border-[#292d43] bg-white px-3.5 py-3 text-sm text-[#24283a] placeholder:text-[#9ca3af]"
              />
            </label>
          )}

          <label className="block">
            <span className="mb-1.5 block font-mono text-xs font-black uppercase tracking-[0.1em]">
              Email
            </span>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="w-full border-2 border-[#292d43] bg-white px-3.5 py-3 text-sm text-[#24283a] placeholder:text-[#9ca3af]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block font-mono text-xs font-black uppercase tracking-[0.1em]">
              Password
            </span>
            <input
              id="auth-password"
              type="password"
              minLength={isSignUp ? 8 : undefined}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              placeholder={isSignUp ? "At least 8 characters" : undefined}
              className="w-full border-2 border-[#292d43] bg-white px-3.5 py-3 text-sm text-[#24283a] placeholder:text-[#9ca3af]"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="border-2 border-[#292d43] bg-[#fef2f2] px-3.5 py-2.5 text-xs font-bold text-[#d40924]"
            >
              {error}
            </div>
          )}

          {notice && <p role="status" className="text-sm font-semibold">{notice}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#292d43] bg-[#24283a] px-5 py-3.5 font-mono text-xs font-black uppercase tracking-[0.12em] text-[var(--accent)] shadow-brutal brutal-press disabled:opacity-60"
          >
            <span>
              {submitting
                ? "OPENING WORKSPACE…"
                : isSignUp
                ? "CREATE WORKSPACE"
                : "Sign in"}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>}
        <a href="/demo" className="mt-5 block text-center text-sm font-semibold underline">Try demo without an account</a>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#58546a]">
          <span>
            {isSignUp ? "Already have an account?" : "Don’t have an account?"}
          </span>
          <button
            type="button"
            onClick={() => {
              setMode(isSignUp ? "signin" : "signup");
              setError("");
            }}
            className="border-2 border-[#292d43] bg-[var(--accent)] px-2.5 py-1 font-mono text-[11px] font-black uppercase text-[#24283a] shadow-brutal-sm"
          >
            {isSignUp ? "Sign in" : "SIGN UP"}
          </button>
        </div>
      </main>

      {/* Bottom Legal / Privacy Tag */}
      <footer className="text-center font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#24283a]">
        BriefReady
      </footer>
    </div>
  );
}
