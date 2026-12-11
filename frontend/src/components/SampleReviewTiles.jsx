import React from "react";

export default function SampleReviewTiles({ slots }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {slots.map((slot) => (
        <div
          key={slot.key}
          className={`min-h-[76px] min-w-0 border-2 p-3 ${
            slot.status === "missing"
              ? "border-[#d40924] bg-[#3a293a] missing-stripes"
              : slot.status === "partial"
              ? "border-[#f99c00] bg-[#392e2f]"
              : "border-[#d4d8e3] bg-[#292d43]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="font-mono text-[10px] font-black uppercase tracking-[0.1em] text-[var(--accent)]">
              {slot.key}
            </span>
            {slot.status && <span
              className={`px-1.5 py-0.5 font-mono text-[9px] font-black uppercase ${
                slot.status === "missing"
                  ? "bg-[#d40924] text-white"
                  : slot.status === "partial"
                  ? "bg-[#f99c00] text-[#24283a]"
                  : "bg-[var(--accent)] text-[#24283a]"
              }`}
            >
              {slot.status === "missing"
                ? "MISSING"
                : slot.status === "partial"
                ? "UNCLEAR"
                : "OK"}
            </span>}
          </div>
          <p className="mt-2 text-xs font-medium text-[#f8f9f5]">
            {slot.text}
          </p>
        </div>
      ))}
    </div>
  );
}
