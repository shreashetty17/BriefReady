import React from "react";
import brandMark from "../assets/briefready-mark.png";

export default function BrandLogo({ onClick, compact = false }) {
  return (
    <button
      type="button"
      aria-label="BriefReady home"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-2 border-2 border-[#0b132b] bg-white px-2 py-0.5 text-left shadow-brutal-sm sm:px-3"
    >
      <img
        src={brandMark}
        alt=""
        width={compact ? 40 : 52}
        height={compact ? 40 : 52}
        className="shrink-0"
      />
      <span
        style={{ fontFamily: '"Barlow Condensed", "Arial Narrow", sans-serif' }}
        className={`font-extrabold italic leading-none tracking-tight ${compact ? "text-2xl" : "text-3xl sm:text-4xl"} text-[#0b132b]`}
      >
        Brief<span className="text-[#2448e8]">Ready</span>
      </span>
    </button>
  );
}
