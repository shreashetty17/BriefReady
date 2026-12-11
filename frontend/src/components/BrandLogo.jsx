import React from "react";
import brandMark from "../assets/briefready-mark.png";

export default function BrandLogo({ onClick, compact = false, dark = false }) {
  return (
    <button
      type="button"
      aria-label="BriefReady home"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-2 text-left"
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
        className={`font-extrabold italic leading-none tracking-tight ${compact ? "text-2xl" : "text-3xl sm:text-4xl"} ${dark ? "text-white" : "text-[#0b132b]"}`}
      >
        Brief<span className={dark ? "text-[#8194ff]" : "text-[#2448e8]"}>Ready</span>
      </span>
    </button>
  );
}
