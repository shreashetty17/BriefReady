import React, { useState } from "react";
import { FileText, LayoutGrid, LogOut, Menu, Plus, Sparkles } from "lucide-react";
import BrandLogo from "./BrandLogo.jsx";

const NAV_ITEMS = [
  { id: "dashboard", label: "OVERVIEW", icon: LayoutGrid },
  { id: "review", label: "NEW REVIEW", icon: Sparkles, badge: "NEW" },
  { id: "brief", label: "BRIEF", icon: FileText },
];

export default function SidebarLayout({
  activeRoute,
  onNavigate,
  onGoHome,
  user,
  onSignOut,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayName = user?.name || "Workspace member";
  const displayEmail = user?.email || "you@studio.com";
  const initial = displayName.trim().charAt(0).toUpperCase() || "B";

  const handleNav = (route) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <div className="flex min-h-screen bg-[#f3f6fc] text-[#0b132b]">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-[#0b132b]/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-[264px] shrink-0 flex-col border-r-4 border-[#0b132b] bg-white p-5 transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <BrandLogo onClick={onGoHome} />

        <button
          type="button"
          onClick={() => handleNav("review")}
          className="mt-6 flex w-full items-center justify-center gap-2 border-2 border-[#0b132b] bg-[#2ee59d] px-4 py-3 font-mono text-xs font-black uppercase tracking-[0.1em] text-[#0b132b] shadow-brutal-sm brutal-press hover:bg-[#22d38d]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>NEW REVIEW</span>
        </button>

        <div className="mt-8">
          <p className="mb-3 px-2 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-[#475569]">
            WORKSPACE
          </p>
          <nav aria-label="Workspace navigation" className="space-y-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center gap-3 border-2 px-3 py-3 font-mono text-xs font-black uppercase tracking-[0.08em] transition ${
                    isActive
                      ? "border-[#0b132b] bg-[#2ee59d] text-[#0b132b] shadow-brutal-sm"
                      : "border-transparent text-[#475569] hover:border-[#0b132b] hover:bg-[#f3f6fc] hover:text-[#0b132b]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto border border-[#0b132b] bg-[#2448e8] px-1.5 py-0.5 text-[9px] font-black text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Card */}
        <div className="mt-auto border-2 border-[#0b132b] bg-[#f3f6fc] p-4 shadow-brutal-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#0b132b] bg-[#0b132b] font-mono text-sm font-black text-[#2ee59d]">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#0b132b]">
                {displayName}
              </p>
              <p className="truncate font-mono text-[11px] text-[#475569]">
                {displayEmail}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="mt-4 flex items-center gap-2 font-mono text-[11px] font-black uppercase tracking-[0.08em] text-[#475569] transition hover:text-[#ff3b5c]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SIGN OUT</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 bg-brutal-grid">
        {/* Mobile Header */}
        <div className="flex items-center justify-between border-b-4 border-[#0b132b] bg-[#f3f6fc] px-4 py-3 lg:hidden">
          <button
            type="button"
            aria-label="Open workspace navigation"
            onClick={() => setMobileOpen(true)}
            className="border-2 border-[#0b132b] bg-white p-2 text-[#0b132b] shadow-brutal-sm"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <BrandLogo compact onClick={onGoHome} />
          <div className="w-9" />
        </div>

        {children}
      </main>
    </div>
  );
}
