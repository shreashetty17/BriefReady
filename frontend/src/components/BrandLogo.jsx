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
        style={{ fontFamily: '"Barlow Condensed", "Arial Narrow", sans-serif' }}
        className={`border-2 border-[#0b132b] bg-white font-extrabold italic leading-none tracking-tight text-[#0b132b] ${
          compact
            ? "px-2.5 py-1 text-xl shadow-brutal-sm"
            : "px-3 py-1.5 text-2xl shadow-brutal-sm"
        }`}
      >
        Brief<span className="text-[#2448e8]">Ready</span>
      </span>
    </button>
  );
}
