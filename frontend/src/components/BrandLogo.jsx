import React from "react";
import brandMark from "../assets/briefready-mark.png";

export default function BrandLogo({ onClick, compact = false }) {
  return (
    <button
      type="button"
      aria-label="BriefReady home"
      onClick={onClick}
      className="relative isolate inline-flex shrink-0 items-center gap-1.5 px-[15px] py-1.5 text-left"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 inset-x-1 -z-10 -skew-x-12 border-2 border-[#0b132b] bg-white shadow-brutal-sm"
      />
      <img
        src={brandMark}
        alt=""
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        className="shrink-0"
      />
      <span
        style={{ fontFamily: '"Barlow Condensed", "Arial Narrow", sans-serif' }}
        className={`font-extrabold italic leading-none tracking-tight ${compact ? "text-xl" : "text-2xl sm:text-3xl"} text-[#0b132b]`}
      >
        Brief<span className="text-[#2448e8]">Ready</span>
      </span>
    </button>
  );
}
