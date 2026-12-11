import React from "react";
import brandMark from "../assets/briefready-mark.png";

const logoSilhouette = `polygon(
  8px 0, calc(100% - 8px) 0,
  100% 35%, calc(100% - 5px) 50%, 100% 65%,
  calc(100% - 8px) 100%, 8px 100%,
  0 65%, 5px 50%, 0 35%
)`;

export default function BrandLogo({ onClick, compact = false }) {
  return (
    <button
      type="button"
      aria-label="BriefReady home"
      onClick={onClick}
      className="relative isolate inline-flex shrink-0 items-center gap-1.5 px-[15px] py-1.5 text-left"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 drop-shadow-[2px_3px_0_#0b132b]">
        <span className="absolute inset-0 bg-[#0b132b]" style={{ clipPath: logoSilhouette }} />
        <span className="absolute inset-[2px] bg-white" style={{ clipPath: logoSilhouette }} />
      </span>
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
