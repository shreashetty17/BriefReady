import React, { useState } from "react";
import { FileText, LayoutGrid, LogOut, Menu, MessageSquare, Sparkles } from "lucide-react";
import BrandLogo from "./BrandLogo.jsx";

const NAV_ITEMS = [
  { id: "dashboard", label: "My briefs", icon: LayoutGrid },
  { id: "request", label: "1. Add request", icon: Sparkles },
  { id: "review", label: "2. Check requirements", icon: FileText, needsReview: true },
  { id: "clarity", label: "3. Answer questions", icon: MessageSquare, needsReview: true },
  { id: "brief", label: "4. Your brief", icon: FileText },
];

export default function SidebarLayout({
  activeRoute,
  hasReview,
  onNavigate,
  onGoHome,
  user,
  isDemo,
  onSignOut,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayName = user?.name || "Workspace member";
  const displayEmail = user?.email;
  const initial = displayName.trim().charAt(0).toUpperCase() || "B";

  const handleNav = (route) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <div className="flex min-h-screen bg-[#f8f9f5] text-[var(--ink)]">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-[#10251c]/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        id="workspace-sidebar"
        onKeyDown={(event) => {
          if (event.key === "Escape") setMobileOpen(false);
        }}
        className={`fixed inset-y-0 left-0 z-30 flex w-[236px] shrink-0 flex-col overflow-y-auto bg-[#24283a] p-4 text-[#edf4e7] transition-transform lg:sticky lg:top-0 lg:h-screen lg:visible lg:translate-x-0 ${
          mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <BrandLogo dark onClick={onGoHome} />

        <div className="mt-12">
          <p className="mb-3 px-3 text-xs font-semibold text-[#a7bca7]">
            Workspace
          </p>
          <nav aria-label="Workspace navigation" className="space-y-1">
            {NAV_ITEMS.filter((item) => !item.needsReview || hasReview).map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold transition ${
                    isActive
                      ? "bg-[var(--accent)] text-[#172b21]"
                      : "text-[#d2e0ce] hover:bg-[#3c4057] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Card */}
        <div className="mt-auto rounded-xl border border-[#3c5245] bg-[#303449] p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--forest)] text-sm font-bold text-white">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#edf4e7]">
                {displayName}
              </p>
              {displayEmail && <p className="truncate text-xs text-[#a7bca7]">{displayEmail}</p>}
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#c3d6c0] transition hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isDemo ? "Exit demo" : "Sign out"}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        {/* Mobile Header */}
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-[#24283a] px-5 py-4 text-[#edf4e7] lg:hidden">
          <button
            type="button"
            aria-label={mobileOpen ? "Close workspace navigation" : "Open workspace navigation"}
            aria-controls="workspace-sidebar"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-[#edf4e7] hover:bg-[#3c4057]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <BrandLogo dark compact onClick={onGoHome} />
          <div className="w-9" />
        </div>

        {children}
      </main>
    </div>
  );
}
