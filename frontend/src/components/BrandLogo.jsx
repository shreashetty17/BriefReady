import React from "react";

/**
 * BriefReady geometric scope-reticle emblem + boxed wordmark.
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
      className="group inline-flex items-center gap-2 text-left"
    >
      <span
        className={`flex items-center justify-center border-2 border-[#0b132b] ${
          compact ? "h-8 w-8" : "h-10 w-10"
        } ${dark ? "bg-[#2ee59d] text-[#0b132b]" : "bg-[#0b132b] text-[#2ee59d]"}`}
      >
        <span
          className={`flex items-center justify-center border-2 ${
            compact ? "h-4 w-4" : "h-5 w-5"
          } ${dark ? "border-[#0b132b]" : "border-[#2ee59d]"}`}
        >
          <span
            className={`${compact ? "h-1.5 w-1.5" : "h-2 w-2"} ${
              dark ? "bg-[#0b132b]" : "bg-[#2ee59d]"
            }`}
          />
        </span>
      </span>
      <span
        className={`border-2 border-[#0b132b] bg-white font-black uppercase tracking-[-0.03em] text-[#0b132b] ${
          compact
            ? "px-2.5 py-1 text-sm shadow-brutal-sm"
            : "px-3 py-1.5 text-base shadow-brutal-sm"
        }`}
      >
        BRIEF<span className="text-[#2448e8]">READY</span>
      </span>
    </button>
  );
}
