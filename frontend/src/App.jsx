import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import { getAuthClient } from "./supabase.js";
import HowItWorksPage from "./components/HowItWorksPage.jsx";
import LandingPage from "./components/LandingPage.jsx";
import AuthPage from "./components/AuthPage.jsx";
import SidebarLayout from "./components/SidebarLayout.jsx";
import DashboardPage from "./components/DashboardPage.jsx";
import ReviewPage from "./components/ReviewPage.jsx";
import BriefPage from "./components/BriefPage.jsx";

const ROUTE_PATHS = {
  landing: "/",
  login: "/login",
  signup: "/signup",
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
  if (path === "/login" || path === "/auth") return "login";
  if (path === "/signup") return "signup";
  if (path === "/dashboard") return "dashboard";
  if (path === "/favorites") return "favorites";
  if (path === "/request" || path === "/workspace") return "request";
  if (path === "/review") return "review";
  if (path === "/clarity") return "clarity";
  if (path === "/scopeiq") return "scopeiq";
  if (path === "/brief") return "brief";
  return "landing";
}

export default function App() {
  const [auth, setAuth] = useState(null);
  const [account, setAccount] = useState(null);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    let subscription;
    getAuthClient().then((client) => {
      if (!active) return;
      const result = client.auth.onAuthStateChange((_event, current) => {
        setAccount(current?.user || null);
        setAuth(client);
      });
      subscription = result.data.subscription;
    }).catch(() => {
      if (active) setAuthError("Sign-in is temporarily unavailable. Please refresh to try again.");
    });
    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  const guestToken = window.sessionStorage.getItem("briefready_guest_token");
  return <Workspace key={guestToken || account?.id || "signed-out"} account={account} auth={auth} authError={authError} guestToken={guestToken} />;
}

function Workspace({ account, auth, authError, guestToken }) {
  const [route, setRoute] = useState(getRouteFromPath);
  const user = guestToken
    ? { email: "Guest workspace", name: "Guest" }
    : account && { email: account.email, name: account.user_metadata?.name || account.email };
  const [briefs, setBriefs] = useState([]);
  const [session, setSession] = useState(null);
  const [requestText, setRequestText] = useState("");
  const [loadingBriefs, setLoadingBriefs] = useState(Boolean(account || guestToken));
  const activeKey = guestToken ? "briefready_active_guest" : account && `briefready_active_${account.id}`;
  const [privacyAck, setPrivacyAck] = useState(false);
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
    if (!activeKey) return;
    let active = true;
    api.listBriefs().then((saved) => {
      if (!active) return;
      setBriefs(saved);
      const id = window.sessionStorage.getItem(activeKey);
      const brief = saved.find((item) => item.session_id === id);
      if (brief) {
        setSession(brief);
        setRequestText(brief.original_request);
      }
    }).catch((error) => {
      if (active) setActionError(error.message);
    }).finally(() => {
      if (active) setLoadingBriefs(false);
    });
    return () => { active = false; };
  }, [activeKey]);

  useEffect(() => {
    if (!activeKey || loadingBriefs) return;
    if (session) window.sessionStorage.setItem(activeKey, session.session_id);
    else window.sessionStorage.removeItem(activeKey);
  }, [activeKey, loadingBriefs, session?.session_id]);

  const navigate = (nextRoute) => {
    const targetPath = ROUTE_PATHS[nextRoute] || "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  useEffect(() => {
    if ((account || guestToken) && (route === "login" || route === "signup")) navigate("dashboard");
  }, [account, guestToken, route]);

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

  const handleApproval = async (action, feedback = "") => {
    if (!session || busyAction) return false;
    setActionError("");
    setBusyAction(true);
    try {
      const updated = await api.updateApproval(session.session_id, action, feedback);
      setSession(updated);
      upsertBrief(updated);
      return true;
    } catch (err) {
      setActionError(err.message || "Could not update the approval record.");
      return false;
    } finally {
      setBusyAction(false);
    }
  };

  const handleStartNewReview = (initialRequest = "") => {
    if (busyAction || loadingAnalyze) return;
    setPrivacyAck(false);
    setSession(null);
    setPreview(null);
    setRequestText(typeof initialRequest === "string" ? initialRequest : "");
    setAnalyzeError("");
    setActionError("");
    navigate("request");
  };

  const handleToggleFavorite = async (sessionId) => {
    if (busyAction) return;
    const brief = briefs.find((item) => item.session_id === sessionId);
    if (!brief) return;
    setActionError("");
    setBusyAction(true);
    try {
      const { favorite } = await api.setFavorite(sessionId, !brief.favorite);
      setBriefs((current) => current.map((item) =>
        item.session_id === sessionId ? { ...item, favorite } : item
      ));
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyAction(false);
    }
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
      navigate("brief");
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSignOut = async () => {
    if (guestToken) {
      window.sessionStorage.removeItem("briefready_guest_token");
      window.sessionStorage.removeItem(activeKey);
      window.location.assign("/");
      return;
    }
    const { error } = await auth.auth.signOut({ scope: "local" });
    if (error) {
      setActionError(error.message);
      return;
    }
    window.sessionStorage.removeItem(activeKey);
    window.location.assign("/");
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
            navigate(mode === "signup" ? "signup" : "login");
          }
        }}
      />
    );
  }

  // Sign-in and sign-up each have a focused page; gated routes send visitors to sign-in.
  if (route === "login" || route === "signup" || !user) {
    return (
      <AuthPage
        key={route === "signup" ? "signup" : "login"}
        initialMode={route === "signup" ? "signup" : "signin"}
        onNavigateMode={(mode) => navigate(mode === "signup" ? "signup" : "login")}
        onBackHome={() => navigate("landing")}
        auth={auth}
        authError={authError}
        onGuestAccess={() => {
          const bytes = window.crypto.getRandomValues(new Uint8Array(32));
          const token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
          window.sessionStorage.setItem("briefready_guest_token", token);
          window.location.assign("/dashboard");
        }}
      />
    );
  }

  if (loadingBriefs) return <p role="status" className="p-6 font-bold">Loading your briefs…</p>;

  return (
    <SidebarLayout
      activeRoute={route}
      onNavigate={navigate}
      onGoHome={() => navigate("landing")}
      user={user}
      onSignOut={handleSignOut}
    >
      {(route === "dashboard" || route === "favorites") && (
        <DashboardPage
          key={route}
          favoritesOnly={route === "favorites"}
          guestMode={Boolean(guestToken)}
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
          guestMode={Boolean(guestToken)}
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
          onApproval={handleApproval}
          onUndo={handleUndo}
          onNewReview={handleStartNewReview}
          onBackToDashboard={() => navigate("dashboard")}
        />
      )}
    </SidebarLayout>
  );
}
