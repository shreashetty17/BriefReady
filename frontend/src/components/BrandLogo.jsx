import React from "react";
import brandMark from "../assets/briefready-mark.png";

export default function BrandLogo({ onClick, compact = false }) {
  return (
    <button
      type="button"
      aria-label="BriefReady home"
      onClick={onClick}
      className="group inline-flex items-center gap-2 text-left"
    >
      <img
        src={brandMark}
        alt=""
        width={compact ? 32 : 40}
        height={compact ? 32 : 40}
        className="shrink-0"
      />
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
