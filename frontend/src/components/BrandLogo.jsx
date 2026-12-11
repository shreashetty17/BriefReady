import React from "react";
import brandMark from "../assets/briefready-mark.png";

const boltOutline = "polygon(12px 0, 100% 0, calc(100% - 9px) 39%, 100% 39%, calc(100% - 12px) 100%, 0 100%, 9px 61%, 0 61%)";

export default function BrandLogo({ onClick, compact = false }) {
  return (
    <button
      type="button"
      aria-label="BriefReady home"
      onClick={onClick}
      className="relative isolate inline-flex shrink-0 items-center gap-2 px-[13px] py-1 text-left sm:px-4"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 drop-shadow-[2px_3px_0_#0b132b]">
        <span className="absolute inset-0 bg-[#0b132b]" style={{ clipPath: boltOutline }} />
        <span className="absolute inset-[2px] bg-white" style={{ clipPath: boltOutline }} />
      </span>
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
