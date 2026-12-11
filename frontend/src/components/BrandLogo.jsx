import React from "react";

/**
 * Shared BriefReady logo button used across public and workspace headers.
 */
export default function BrandLogo({
  onClick,
  dark = false,
  compact = false,
}) {
  return (
    <button
      type="button"
      aria-label="BriefReady home"
      onClick={onClick}
      className={`flex items-center gap-3 text-left ${
        dark ? "text-white" : "text-[var(--ink)]"
      }`}
    >
      <span
        className={`flex items-center justify-center rounded-xl shadow-sm ${
          compact ? "h-9 w-9" : "h-10 w-10"
        } ${dark ? "bg-white/15" : "bg-[var(--forest)]"}`}
      >
        <span
          className={`rounded-full border-2 border-white ${
            compact ? "h-2.5 w-2.5" : "h-3 w-3"
          }`}
        />
      </span>
      <span
        className={`font-semibold tracking-[-0.03em] ${
          compact ? "text-base" : ""
        }`}
      >
        <span>Brief</span>
        <span className={dark ? "text-[#b8dfbd]" : "text-[var(--forest)]"}>
          Ready
        </span>
      </span>
    </button>
  );
}
