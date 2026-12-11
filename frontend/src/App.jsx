import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import { supabase } from "./supabase.js";
import LandingPage from "./components/LandingPage.jsx";
import AuthPage from "./components/AuthPage.jsx";
import SidebarLayout from "./components/SidebarLayout.jsx";
import DashboardPage from "./components/DashboardPage.jsx";
import RequestPage from "./components/RequestPage.jsx";
import ReviewPage from "./components/ReviewPage.jsx";
import ClarityPage from "./components/ClarityPage.jsx";
import BriefPage from "./components/BriefPage.jsx";
import { REVIEW_EXAMPLES, UPLOADED_EXAMPLES } from "./reviewExamples.js";

const DEMO_REQUEST = "I need a modern website for my bakery with online ordering. Please launch it ASAP, but no online payments.";
const USER_STORAGE_KEY = "briefready_user";
const BRIEFS_STORAGE_KEY = "briefready_briefs";

const ROUTE_PATHS = {
  landing: "/",
  auth: "/auth",
  dashboard: "/dashboard",
  request: "/request",
  review: "/review",
  clarity: "/clarity",
  brief: "/brief",
};

function getRouteFromPath() {
  const path = window.location.pathname;
  if (path === "/auth") return "auth";
  if (path === "/dashboard") return "dashboard";
  if (path === "/demo" || path === "/request" || path === "/workspace") return "request";
  if (path === "/review") return "review";
  if (path === "/clarity") return "clarity";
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
  const [account, setAccount] = useState(supabase ? undefined : null);

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, current) => {
      setAccount(current?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (account === undefined) return <p role="status" className="p-6">Loading your workspace…</p>;
  return <Workspace key={account?.id ?? "guest"} account={account} />;
}

function Workspace({ account }) {
  const [route, setRoute] = useState(getRouteFromPath);
  const [demoUser, setDemoUser] = useState(() => window.location.pathname === "/demo"
    ? { name: "Demo visitor" }
    : loadStoredJson(USER_STORAGE_KEY, null));
  const user = account
    ? { name: account.user_metadata?.full_name || account.email, email: account.email }
    : demoUser;
  const [briefs, setBriefs] = useState(() => account ? [] : loadStoredJson(BRIEFS_STORAGE_KEY, []));
  const [savedId, setSavedId] = useState(null);
  const [libraryError, setLibraryError] = useState("");
  const [savingSnapshot, setSavingSnapshot] = useState(false);
  const [loadingBriefId, setLoadingBriefId] = useState(null);

  const [requestText, setRequestText] = useState(() => {
    const { pathname, search } = window.location;
    if (pathname !== "/demo" && pathname !== "/request") return "";
    const exampleId = new URLSearchParams(search).get("example");
    const example = [...REVIEW_EXAMPLES, ...UPLOADED_EXAMPLES].find((entry) => entry.id === exampleId);
    return example?.request ?? (pathname === "/demo" ? DEMO_REQUEST : "");
  });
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
    if (account) return;
    try {
      if (demoUser) {
        window.sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(demoUser));
      } else {
        window.sessionStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [account, demoUser]);

  useEffect(() => {
    if (account) return;
    try {
      window.sessionStorage.setItem(BRIEFS_STORAGE_KEY, JSON.stringify(briefs));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [account, briefs]);

  const accountId = account?.id;
  useEffect(() => {
    if (!accountId) return;
    const controller = new AbortController();
    async function loadBriefs() {
      const { data, error } = await supabase.from("review_snapshots")
        .select("id,snapshot,updated_at").eq("user_id", accountId)
        .order("updated_at", { ascending: false }).abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      if (error) setLibraryError(error.message);
      else setBriefs((current) => {
        const alreadyLoaded = new Set(current.map((brief) => brief.savedId));
        return [...current, ...data.filter((row) => !alreadyLoaded.has(row.id)).map((row) => ({
          ...row.snapshot, savedId: row.id, updatedAt: row.updated_at,
        }))];
      });
    }
    void loadBriefs();
    return () => controller.abort();
  }, [accountId]);

  useEffect(() => {
    if (accountId && route === "auth") {
      window.history.replaceState({}, "", "/dashboard");
      setRoute("dashboard");
    }
  }, [accountId, route]);

  const navigate = (nextRoute) => {
    const targetPath = ROUTE_PATHS[nextRoute] || "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const upsertDemoBrief = (nextSession) => {
    if (account || !nextSession?.session_id) return;
    const stamped = { ...nextSession, updatedAt: new Date().toISOString() };
    setBriefs((prev) => {
      const idx = prev.findIndex((b) => b.session_id === stamped.session_id);
      if (idx === -1) return [stamped, ...prev];
      const copy = [...prev];
      copy[idx] = stamped;
      return copy;
    });
  };

  const saveSnapshot = async (snapshot) => {
    if (!accountId) {
      upsertDemoBrief(snapshot);
      return true;
    }
    const id = savedId || snapshot.session_id;
    const updatedAt = new Date().toISOString();
    setSavingSnapshot(true);
    setActionError("");
    try {
      const { error } = await supabase.from("review_snapshots").upsert({
        id, user_id: accountId, snapshot, updated_at: updatedAt,
      }, { onConflict: "user_id,id" });
      if (error) throw error;
      setSavedId(id);
      setBriefs((current) => [
        { ...snapshot, savedId: id, updatedAt },
        ...current.filter((brief) => brief.savedId !== id),
      ]);
      return true;
    } catch (error) {
      setActionError(error.message || "Could not save this brief.");
      return false;
    } finally {
      setSavingSnapshot(false);
    }
  };

  const handleAnalyze = async (overrideText = null) => {
    const textToUse = overrideText !== null ? overrideText : requestText;
    setAnalyzeError("");
    setLoadingAnalyze(true);
    try {
      const data = await api.analyze(textToUse, privacyAck);
      setSession(data);
      setSavedId(null);
      upsertDemoBrief(data);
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
      upsertDemoBrief(updated);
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
      upsertDemoBrief(reverted);
      setPreview(null);
    } catch (err) {
      setActionError(err.message || "Could not undo last change.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveBrief = async (projectTitle, checklist, persist = false) => {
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
      upsertDemoBrief(updated);
      return persist ? await saveSnapshot(updated) : true;
    } catch (err) {
      setActionError(err.message || "Could not save brief edits.");
      return false;
    } finally {
      setBusyAction(false);
    }
  };

  const handleStartNewReview = () => {
    setSession(null);
    setSavedId(null);
    setPreview(null);
    setRequestText("");
    setAnalyzeError("");
    setActionError("");
    setPrivacyAck(false);
    navigate("request");
  };

  const handleOpenSavedBrief = async (brief) => {
    setActionError("");
    setLibraryError("");
    setPreview(null);
    if (accountId) {
      setLoadingBriefId(brief.savedId);
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session) throw new Error("Please sign in again.");
        const restored = await api.restoreBrief(brief.savedId, data.session.access_token);
        setSession(restored);
        setSavedId(brief.savedId);
        setRequestText(restored.original_request);
        navigate("brief");
      } catch (failure) {
        setLibraryError(failure.message || "Could not reopen this brief.");
      } finally {
        setLoadingBriefId(null);
      }
      return;
    }
    const fresh = await api.getSession(brief.session_id).catch(() => brief);
    setSession(fresh);
    setRequestText(fresh.original_request || "");
    navigate("brief");
  };

  const handleDeleteSavedBrief = async (brief) => {
    if (!window.confirm("Delete this saved brief from your account?")) return;
    setLibraryError("");
    setLoadingBriefId(brief.savedId);
    try {
      const { error } = await supabase.from("review_snapshots").delete()
        .eq("user_id", accountId).eq("id", brief.savedId);
      if (error) throw error;
      setBriefs((current) => current.filter((item) => item.savedId !== brief.savedId));
      setSavedId((current) => current === brief.savedId ? null : current);
    } catch (error) {
      setLibraryError(error.message || "Could not delete this brief.");
    } finally {
      setLoadingBriefId(null);
    }
  };

  const handleSignOut = async () => {
    if (account) {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) {
        setActionError(error.message);
        return;
      }
    } else {
      setDemoUser(null);
      setSession(null);
      setPreview(null);
      setBriefs([]);
      setRequestText("");
      setPrivacyAck(false);
    }
    navigate("landing");
  };

  if (route === "landing") {
    return <LandingPage isAuthenticated={Boolean(account)} />;
  }

  // Unauthenticated access to /auth or gated routes renders AuthPage directly
  if (route === "auth" || !user) {
    return (
      <AuthPage
        initialMode={new URLSearchParams(window.location.search).get("mode") === "signup" ? "signup" : "signin"}
        onBackHome={() => navigate("landing")}
        onAuthenticated={(userInfo) => {
          if (!supabase) setDemoUser(userInfo);
          if (route === "auth") {
            navigate("dashboard");
          }
        }}
      />
    );
  }

  return (
    <SidebarLayout
      activeRoute={!session && (route === "review" || route === "clarity") ? "request" : route}
      hasReview={Boolean(session)}
      onNavigate={navigate}
      onGoHome={() => navigate("landing")}
      user={user}
      isDemo={!account}
      onSignOut={handleSignOut}
    >
      {route === "brief" && actionError && (
        <p role="alert" className="mx-auto max-w-6xl px-5 pt-4 text-sm text-red-700">{actionError}</p>
      )}
      {!account && (
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-5 pt-4 text-sm">
          <p className="text-[var(--muted)]">Demo mode · Briefs are kept in this browser tab.</p>
          {supabase && (
            <nav aria-label="Account" className="flex gap-4 font-semibold text-[var(--forest)]">
              <a className="underline" href="/auth">Sign in</a>
              <a className="underline" href="/auth?mode=signup">Sign up</a>
            </nav>
          )}
        </div>
      )}
      {route === "dashboard" && libraryError && (
        <p role="alert" className="mx-auto max-w-6xl px-5 pt-4 text-sm text-red-700">{libraryError}</p>
      )}
      {route === "dashboard" && (
        <DashboardPage
          briefs={briefs}
          onNewReview={handleStartNewReview}
          onOpenBrief={handleOpenSavedBrief}
          loadingBriefId={loadingBriefId}
          onDeleteBrief={handleDeleteSavedBrief}
        />
      )}

      {(route === "request" || (!session && (route === "review" || route === "clarity"))) && (
        <RequestPage
          requestText={requestText}
          setRequestText={setRequestText}
          privacyAck={privacyAck}
          setPrivacyAck={setPrivacyAck}
          loadingAnalyze={loadingAnalyze}
          analyzeError={analyzeError}
          healthInfo={healthInfo}
          onAnalyze={handleAnalyze}
          onBackToDashboard={() => navigate("dashboard")}
        />
      )}

      {route === "review" && session && (
        <ReviewPage
          key={session.session_id}
          session={session}
          actionError={actionError}
          onEditRequest={() => navigate("request")}
          onOpenClarity={() => navigate("clarity")}
        />
      )}

      {route === "clarity" && session && (
        <ClarityPage
          key={session.session_id}
          session={session}
          preview={preview}
          busyAction={busyAction || savingSnapshot}
          actionError={actionError}
          onRunPreview={handleRunPreview}
          onClosePreview={() => setPreview(null)}
          onClarify={handleClarify}
          onUndo={handleUndo}
          onBackToReview={() => navigate("review")}
          onSaveAndOpen={async () => {
            if (await saveSnapshot(session)) navigate("brief");
          }}
        />
      )}

      {route === "brief" && (
        <BriefPage
          session={session}
          busyAction={busyAction || savingSnapshot}
          onSaveBrief={handleSaveBrief}
          persistent={Boolean(accountId)}
          onUndo={handleUndo}
          onNewReview={handleStartNewReview}
          onBackToDashboard={() => navigate("dashboard")}
        />
      )}
    </SidebarLayout>
  );
}
