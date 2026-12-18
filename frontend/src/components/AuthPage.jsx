import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import BrandLogo from "./BrandLogo.jsx";

export default function AuthPage({
  initialMode = "signin",
  onBackHome,
  auth,
  authError,
  demoCredentials,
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
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const credentials = { email: email.trim(), password };
      const { data, error: authFailure } = isSignUp
        ? await auth.auth.signUp({
          ...credentials,
          options: { data: { name: name.trim() }, emailRedirectTo: `${window.location.origin}/auth` },
        })
        : await auth.auth.signInWithPassword(credentials);
      if (authFailure) throw authFailure;
      if (isSignUp && !data.session) {
        setNotice("Check your email for a confirmation link, then return to BriefReady to log in.");
      }
    } catch (failure) {
      setError(failure.message || "Could not complete sign-in. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter flex min-h-screen flex-col justify-between bg-brand-grid px-4 py-6 text-[#0b132b] sm:px-8">
      {/* Top Left Brand */}
      <div className="flex items-center justify-between">
        <BrandLogo onClick={onBackHome} />
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 border-2 border-[#0b132b] bg-white px-3.5 py-2 font-mono text-xs font-black uppercase tracking-[0.08em] shadow-brutal-sm brutal-press"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>
      </div>

      {/* Centered Crisp White Card */}
      <main className="mx-auto my-10 w-full max-w-md border-4 border-[#0b132b] bg-white p-7 shadow-brutal-lg sm:p-9">
        <span className="inline-block border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-1 font-mono text-[11px] font-black uppercase tracking-[0.12em]">
          {isSignUp ? "CREATE ACCOUNT" : "LOG IN"}
        </span>

        <h1 className="mt-4 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] text-[#0b132b]">
          {isSignUp ? "START FREE" : "WELCOME BACK"}
        </h1>
        <p className="mt-2.5 text-sm text-[#475569]">
          {isSignUp
            ? "Create a private workspace for every brief you scope."
            : "Log in to continue where you left off."}
        </p>

        {demoCredentials?.email && demoCredentials?.password && (
          <section className="mt-5 border-2 border-[#0b132b] bg-[#f3f6fc] p-3" aria-label="Judge demo account">
            <p className="font-mono text-[10px] font-black uppercase tracking-[0.1em]">Judge demo account</p>
            <p className="mt-2 text-xs"><strong>Email:</strong> <code>{demoCredentials.email}</code></p>
            <p className="mt-1 text-xs"><strong>Password:</strong> <code>{demoCredentials.password}</code></p>
            <button
              type="button"
              onClick={() => { setMode("signin"); setEmail(demoCredentials.email); setPassword(demoCredentials.password); setError(""); }}
              className="mt-3 border-2 border-[#0b132b] bg-[#2ee59d] px-3 py-2 font-mono text-[10px] font-black uppercase"
            >
              Use demo account
            </button>
          </section>
        )}

        {/* Mode Switcher */}
        <div className="mt-6 grid grid-cols-2 border-2 border-[#0b132b] bg-[#f3f6fc] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError("");
            }}
            className={`py-2 font-mono text-xs font-black uppercase tracking-[0.08em] transition ${
              !isSignUp
                ? "border-2 border-[#0b132b] bg-[#2ee59d] text-[#0b132b] shadow-brutal-sm"
                : "border-2 border-transparent text-[#475569] hover:text-[#0b132b]"
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            className={`py-2 font-mono text-xs font-black uppercase tracking-[0.08em] transition ${
              isSignUp
                ? "border-2 border-[#0b132b] bg-[#2ee59d] text-[#0b132b] shadow-brutal-sm"
                : "border-2 border-transparent text-[#475569] hover:text-[#0b132b]"
            }`}
          >
            Sign up
          </button>
        </div>

        {notice && <p role="status" className="mt-4 font-bold text-[#2448e8]">{notice}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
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
                className="w-full border-2 border-[#0b132b] bg-white px-3.5 py-3 text-sm text-[#0b132b] placeholder:text-[#94a3b8]"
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
              className="w-full border-2 border-[#0b132b] bg-white px-3.5 py-3 text-sm text-[#0b132b] placeholder:text-[#94a3b8]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block font-mono text-xs font-black uppercase tracking-[0.1em]">
              Password
            </span>
            <input
              id="auth-password"
              type="password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full border-2 border-[#0b132b] bg-white px-3.5 py-3 text-sm text-[#0b132b] placeholder:text-[#94a3b8]"
            />
          </label>

          {(error || authError) && (
            <div
              role="alert"
              className="border-2 border-[#0b132b] bg-[#fff1f3] px-3.5 py-2.5 text-xs font-bold text-[#ff3b5c]"
            >
              {error || authError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !auth}
            className="inline-flex w-full items-center justify-center gap-2 border-2 border-[#0b132b] bg-[#0b132b] px-5 py-3.5 font-mono text-xs font-black uppercase tracking-[0.12em] text-[#2ee59d] shadow-brutal brutal-press disabled:opacity-60"
          >
            <span>
              {submitting
                ? "OPENING WORKSPACE…"
                : isSignUp
                ? "CREATE WORKSPACE"
                : "LOG IN"}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#475569]">
          <span>
            {isSignUp ? "Already have an account?" : "Don’t have an account?"}
          </span>
          <button
            type="button"
            onClick={() => {
              setMode(isSignUp ? "signin" : "signup");
              setError("");
            }}
            className="border-2 border-[#0b132b] bg-[#2ee59d] px-2.5 py-1 font-mono text-[11px] font-black uppercase text-[#0b132b] shadow-brutal-sm"
          >
            {isSignUp ? "LOG IN" : "SIGN UP"}
          </button>
        </div>
      </main>

      {/* Bottom Legal / Privacy Tag */}
      <footer className="text-center font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-white">
        © 2026 BRIEFREADY · PRIVATE WORKSPACE
      </footer>
    </div>
  );
}
