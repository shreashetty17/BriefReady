import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import HowItWorksPage from "./components/HowItWorksPage.jsx";
import LandingPage from "./components/LandingPage.jsx";
import AuthPage from "./components/AuthPage.jsx";
import SidebarLayout from "./components/SidebarLayout.jsx";
import DashboardPage from "./components/DashboardPage.jsx";
import ReviewPage from "./components/ReviewPage.jsx";
import BriefPage from "./components/BriefPage.jsx";

const USER_STORAGE_KEY = "briefready_user";
const BRIEFS_STORAGE_KEY = "briefready_briefs";
const ACTIVE_BRIEF_KEY = "briefready_active_brief";

const ROUTE_PATHS = {
  landing: "/",
  auth: "/auth",
  dashboard: "/dashboard",
  favorites: "/favorites",
  request: "/request",
  review: "/review",
  clarity: "/clarity",
  scopeiq: "/scopeiq",
  brief: "/brief",
};

function getRouteFromPath() {
  const path = window.location.pathname;
  if (path === "/how-it-works") return "how-it-works";
  if (path === "/auth") return "auth";
  if (path === "/dashboard") return "dashboard";
  if (path === "/favorites") return "favorites";
  if (path === "/request" || path === "/workspace") return "request";
  if (path === "/review") return "review";
  if (path === "/clarity") return "clarity";
  if (path === "/scopeiq") return "scopeiq";
  if (path === "/brief") return "brief";
  return "landing";
}

function loadStoredJson(key, fallback) {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [route, setRoute] = useState(getRouteFromPath);
  const [authMode, setAuthMode] = useState("signin");
  const [user, setUser] = useState(() => loadStoredJson(USER_STORAGE_KEY, null));
  const [briefs, setBriefs] = useState(() => loadStoredJson(BRIEFS_STORAGE_KEY, []));

  const [session, setSession] = useState(() => {
    const activeId = loadStoredJson(ACTIVE_BRIEF_KEY, null);
    return briefs.find((brief) => brief.session_id === activeId) || null;
  });
  const [requestText, setRequestText] = useState(session?.original_request || "");
  const [privacyAck, setPrivacyAck] = useState(true);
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
    try {
      if (user) {
        window.sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        window.sessionStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [user]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(BRIEFS_STORAGE_KEY, JSON.stringify(briefs));
      window.sessionStorage.setItem(ACTIVE_BRIEF_KEY, JSON.stringify(session?.session_id || null));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [briefs, session?.session_id]);

  const navigate = (nextRoute) => {
    const targetPath = ROUTE_PATHS[nextRoute] || "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const upsertBrief = (nextSession) => {
    if (!nextSession?.session_id) return;
    const stamped = { ...nextSession, updatedAt: new Date().toISOString() };
    setBriefs((prev) => {
      const idx = prev.findIndex((b) => b.session_id === stamped.session_id);
      if (idx === -1) return [stamped, ...prev];
      const copy = [...prev];
      copy[idx] = { ...stamped, favorite: copy[idx].favorite };
      return copy;
    });
  };

  const handleAnalyze = async (overrideText = null) => {
    const textToUse = overrideText !== null ? overrideText : requestText;
    setAnalyzeError("");
    setLoadingAnalyze(true);
    try {
      const data = await api.analyze(textToUse, privacyAck);
      setSession(data);
      upsertBrief(data);
      setPreview(null);
      setActionError("");
      navigate("review");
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
      upsertBrief(updated);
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
      upsertBrief(reverted);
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
      upsertBrief(updated);
      return true;
    } catch (err) {
      setActionError(err.message || "Could not save brief edits.");
      return false;
    } finally {
      setBusyAction(false);
    }
  };

  const handleStartNewReview = () => {
    setSession(null);
    setPreview(null);
    setRequestText("");
    setAnalyzeError("");
    setActionError("");
    navigate("request");
  };

  const handleToggleFavorite = (sessionId) => {
    setBriefs((current) => current.map((brief) =>
      brief.session_id === sessionId ? { ...brief, favorite: !brief.favorite } : brief
    ));
  };

  const handleDeleteBrief = async (brief) => {
    if (busyAction || !window.confirm(`Delete “${brief.project_title || "Untitled brief"}”? This cannot be undone.`)) return;
    setActionError("");
    setBusyAction(true);
    try {
      await api.clearSession(brief.session_id);
      setBriefs((current) => current.filter((item) => item.session_id !== brief.session_id));
      if (session?.session_id === brief.session_id) {
        setSession(null);
        setPreview(null);
        setRequestText("");
      }
    } catch {
      setActionError("Could not delete the brief. Please try again.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleOpenSavedBrief = async (brief) => {
    if (busyAction) return;
    setBusyAction(true);
    setActionError("");
    setPreview(null);
    try {
      const fresh = await api.getSession(brief.session_id);
      setSession(fresh);
      setRequestText(fresh.original_request);
    } catch {
      // Fall back to stored session snapshot if backend memory was restarted
      setSession(brief);
      setRequestText(brief.original_request || "");
    } finally {
      setBusyAction(false);
    }
    navigate("brief");
  };

  const handleSignOut = () => {
    setUser(null);
    setRequestText("");
    setSession(null);
    setPreview(null);
    setBriefs([]);
    window.sessionStorage.removeItem(BRIEFS_STORAGE_KEY);
    navigate("landing");
  };

  if (route === "how-it-works") return <HowItWorksPage />;

  if (route === "landing") {
    return (
      <LandingPage
        isAuthenticated={Boolean(user)}
        onNavigateAuth={(mode = "signin") => {
          if (user) {
            navigate("dashboard");
          } else {
            setAuthMode(mode);
            navigate("auth");
          }
        }}
      />
    );
  }

  // Unauthenticated access to /auth or gated routes renders AuthPage directly
  if (route === "auth" || !user) {
    return (
      <AuthPage
        initialMode={authMode}
        onBackHome={() => navigate("landing")}
        onAuthenticated={(userInfo) => {
          setUser(userInfo);
          if (route === "auth") {
            navigate("dashboard");
          }
        }}
      />
    );
  }

  return (
    <SidebarLayout
      activeRoute={route}
      onNavigate={(next) => next === "request" ? handleStartNewReview() : navigate(next)}
      onGoHome={() => navigate("landing")}
      user={user}
      onSignOut={handleSignOut}
    >
      {(route === "dashboard" || route === "favorites") && (
        <DashboardPage
          key={route}
          favoritesOnly={route === "favorites"}
          briefs={briefs}
          onNewReview={handleStartNewReview}
          onOpenBrief={handleOpenSavedBrief}
          onToggleFavorite={handleToggleFavorite}
          onDeleteBrief={handleDeleteBrief}
          busy={busyAction}
          actionError={actionError}
        />
      )}

      {["request", "review", "clarity", "scopeiq"].includes(route) && (
        <ReviewPage
          key={session?.session_id || "new"}
          step={route}
          requestText={requestText}
          setRequestText={setRequestText}
          privacyAck={privacyAck}
          setPrivacyAck={setPrivacyAck}
          session={session}
          preview={preview}
          loadingAnalyze={loadingAnalyze}
          analyzeError={analyzeError}
          busyAction={busyAction}
          actionError={actionError}
          healthInfo={healthInfo}
          onAnalyze={() => handleAnalyze()}
          onRunPreview={handleRunPreview}
          onClosePreview={() => setPreview(null)}
          onClarify={handleClarify}
          onUndo={handleUndo}
          onNavigate={(next) => {
            setActionError("");
            navigate(next);
          }}
        />
      )}

      {route === "brief" && (
        <BriefPage
          session={session}
          busyAction={busyAction}
          onBackToScope={() => navigate("scopeiq")}
          onSaveBrief={handleSaveBrief}
          onUndo={handleUndo}
          onNewReview={handleStartNewReview}
          onBackToDashboard={() => navigate("dashboard")}
        />
      )}
    </SidebarLayout>
  );
}
