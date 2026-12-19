"use client";

import React from "react";
import { Info } from "lucide-react";

interface AdSlotProps {
  label?: string;
  size?: "leaderboard" | "inline";
  className?: string;
}

/**
 * Clean, unobtrusive placeholder for future Google AdSense or direct sponsorship units.
 */
export function AdSlot({
  label = "Advertisement Slot • Reserved for future sponsor banner",
  size = "leaderboard",
  className = "",
}: AdSlotProps) {
  return (
    <div
      className={`flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-4 text-center text-xs text-slate-500 ${
        size === "leaderboard" ? "py-4" : "py-8"
      } ${className}`}
      role="complementary"
      aria-label="Advertisement slot"
    >
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1 rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
          <Info className="h-3 w-3" />
          Ad Ready
        </span>
        <span>{label}</span>
      </div>
    </div>
  );
}
