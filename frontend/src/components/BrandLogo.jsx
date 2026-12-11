import React from "react";
import brandMark from "../assets/briefready-mark.png";

const logoSilhouette = `polygon(
  15px 18%, calc(100% - 27px) 0, calc(100% - 23px) 7%,
  calc(100% - 32px) 28%, calc(100% - 6px) 23%, 100% 35%,
  calc(100% - 14px) 78%, 57% 87%, 26px 100%, 30px 82%,
  10px 90%, 6px 85%, 15px 58%, 4px 65%, 0 59%
)`;

export default function BrandLogo({ onClick, compact = false }) {
  return (
    <button
      type="button"
      aria-label="BriefReady home"
      onClick={onClick}
      className="relative isolate inline-flex shrink-0 items-center gap-1.5 pl-[18px] pr-[20px] pt-2 pb-1 text-left"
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
