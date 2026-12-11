import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import { supabase } from "./supabase.js";
import SavedBriefs from "./components/SavedBriefs.jsx";
import LandingPage from "./components/LandingPage.jsx";
import AuthPage from "./components/AuthPage.jsx";
import HeaderNav from "./components/HeaderNav.jsx";
import RequestStage from "./components/RequestStage.jsx";
import EvidenceReviewStage from "./components/EvidenceReviewStage.jsx";
import BriefStage from "./components/BriefStage.jsx";

const BAKERY_DEMO_TEXT =
  "Build a modern website for my bakery with online ordering. I need it ASAP.";

function getRouteFromPath() {
  const path = window.location.pathname;
  if (path === "/auth") return "auth";
  if (path === "/workspace") return "workspace";
  if (path === "/saved") return "saved";
  return "landing";
}

export default function App() {
  const [route, setRoute] = useState(getRouteFromPath);
  const [authMode, setAuthMode] = useState("signin");
  const [user, setUser] = useState(null);
  const [accountError, setAccountError] = useState("");

  const [activeStep, setActiveStep] = useState("request");
  const [requestText, setRequestText] = useState(BAKERY_DEMO_TEXT);
  const [privacyAck, setPrivacyAck] = useState(false);
  const [session, setSession] = useState(null);
  const [preview, setPreview] = useState(null);
  const [healthInfo, setHealthInfo] = useState(null);

  const [loadingAnalyze, setLoadingAnalyze] = useState(false);
  const [analyzeError, setAnalyzeError] = useState("");
  const [busyAction, setBusyAction] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const onPopState = () => setRoute(getRouteFromPath());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    api
      .health()
      .then((data) => setHealthInfo(data))
      .catch(() => setHealthInfo(null));
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, current) => {
      if (event === "SIGNED_OUT") {
        setSession(null);
        setPreview(null);
        setRequestText(BAKERY_DEMO_TEXT);
        setPrivacyAck(false);
        setActiveStep("request");
      }
      setUser(current?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const navigate = (nextRoute) => {
    const targetPath = nextRoute === "landing" ? "/" : `/${nextRoute}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const signOut = async () => {
    setAccountError("");
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) setAccountError(error.message);
    else navigate("landing");
  };

  const handleAnalyze = async (overrideText = null) => {
    const textToUse = overrideText !== null ? overrideText : requestText;
    setAnalyzeError("");
    setLoadingAnalyze(true);
    try {
      const data = await api.analyze(textToUse, privacyAck);
      setSession(data);
      setPreview(null);
      setActionError("");
      navigate("workspace");
      setActiveStep("review");
    } catch (err) {
      setAnalyzeError(err.message || "Failed to analyze client request.");
    } finally {
      setLoadingAnalyze(false);
    }
  };

  const handleRunPreview = async (questionId, optA = null, optB = null) => {
    if (!session) return;
    setActionError("");
    setBusyAction(true);
    try {
      const res = await api.preview(session.session_id, questionId, optA, optB);
      setPreview(res);
    } catch (err) {
      setActionError(err.message || "Could not generate scope preview.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleClarify = async (questionId, clientAnswer, selectedOptionId = null) => {
    if (!session) return false;
    setActionError("");
    setBusyAction(true);
    try {
      const updated = await api.clarify(
        session.session_id,
        questionId,
        clientAnswer,
        selectedOptionId
      );
      setSession(updated);
      setPreview(null);
      return true;
    } catch (err) {
      setActionError(err.message || "Could not record client clarification.");
      return false;
    } finally {
      setBusyAction(false);
    }
  };

  const handleUndo = async () => {
    if (!session) return;
    setActionError("");
    setBusyAction(true);
    try {
      const reverted = await api.undo(session.session_id);
      setSession(reverted);
      setPreview(null);
    } catch (err) {
      setActionError(err.message || "Could not undo last change.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveBrief = async (projectTitle, checklist) => {
    if (!session) return false;
    setActionError("");
    setBusyAction(true);
    try {
      const updated = await api.updateBrief(
        session.session_id,
        projectTitle,
        checklist
      );
      setSession(updated);
      return true;
    } catch (err) {
      setActionError(err.message || "Could not save brief edits.");
      return false;
    } finally {
      setBusyAction(false);
    }
  };

  const handleResetSession = async () => {
    if (session?.session_id) {
      api.clearSession(session.session_id).catch(() => {});
    }
    setSession(null);
    setPreview(null);
    setActionError("");
    setAnalyzeError("");
    setActiveStep("request");
  };

  if (route === "landing") {
    return (
      <LandingPage
        onNavigateAuth={(mode = "signin") => {
          if (user) {
            navigate("workspace");
          } else {
            setAuthMode(mode);
            navigate("auth");
          }
        }}
        onScrollToHowItWorks={() => {
          const el = document.getElementById("how-it-works");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
      />
    );
  }

  if (route === "auth") {
    return (
      <AuthPage
        initialMode={authMode}
        onBackHome={() => navigate("landing")}
        onAuthenticated={() => navigate("workspace")}
      />
    );
  }

  if (route === "saved" && user) {
    return <SavedBriefs key={user.id} onBack={() => navigate("workspace")} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-grid text-[var(--ink)]">
      <HeaderNav
        activeStep={activeStep}
        onSelectStep={setActiveStep}
        session={session}
        onResetSession={handleResetSession}
        onGoHome={() => navigate("landing")}
      />

      <main className="flex-1 pb-12">
        <div className="mx-auto flex max-w-6xl justify-end gap-4 px-4 pt-4 text-sm text-[var(--forest)]">
          {user ? (
            <>
              <button onClick={() => navigate("saved")}>Saved briefs</button>
              <button onClick={signOut}>Sign out</button>
            </>
          ) : (
            <button onClick={() => navigate("auth")}>Sign in</button>
          )}
        </div>
        {accountError && <p role="alert" className="mx-auto max-w-6xl px-4">{accountError}</p>}
        {activeStep === "request" && (
          <RequestStage
            requestText={requestText}
            setRequestText={setRequestText}
            privacyAck={privacyAck}
            setPrivacyAck={setPrivacyAck}
            loading={loadingAnalyze}
            error={analyzeError}
            onAnalyze={() => handleAnalyze()}
            healthInfo={healthInfo}
          />
        )}

        {activeStep === "review" && session && (
          <EvidenceReviewStage
            session={session}
            preview={preview}
            onRunPreview={handleRunPreview}
            onClosePreview={() => setPreview(null)}
            onClarify={handleClarify}
            onUndo={handleUndo}
            onGoToBrief={() => setActiveStep("brief")}
            busyAction={busyAction}
            actionError={actionError}
          />
        )}

        {activeStep === "brief" && session && (
          <BriefStage
            key={session.session_id}
            session={session}
            onSaveBrief={handleSaveBrief}
            user={user}
            onUndo={handleUndo}
            onBackToReview={() => setActiveStep("review")}
            busyAction={busyAction}
          />
        )}
      </main>

      <footer className="border-t border-[var(--line)] bg-white/80 py-5 px-6 text-center text-xs text-[var(--muted)]">
        BriefReady · Evidence-led project clarity for small teams · No permanent storage or
        raw-message logs by default.
      </footer>
    </div>
  );
}
