"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Smartphone } from "@/types/smartphone";
import { PRICE_BRACKETS } from "@/lib/format";
import { PhoneCard } from "@/components/PhoneCard";

interface HomeBudgetTabsProps {
  phones: Smartphone[];
}

export function HomeBudgetTabs({ phones }: HomeBudgetTabsProps) {
  const [activeSlug, setActiveSlug] = useState("under-20000");

  const activeBracket =
    PRICE_BRACKETS.find((b) => b.slug === activeSlug) ?? PRICE_BRACKETS[2];

  const matchingPhones = useMemo(() => {
    return phones
      .filter((p) => p.priceInr >= activeBracket.min && p.priceInr <= activeBracket.max)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);
  }, [phones, activeBracket]);

  return (
    <div>
      {/* Segmented pill tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {PRICE_BRACKETS.map((bracket) => {
          const isActive = bracket.slug === activeSlug;
          return (
            <button
              key={bracket.slug}
              type="button"
              onClick={() => setActiveSlug(bracket.slug)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                isActive
                  ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700"
              }`}
            >
              {bracket.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <p className="text-sm text-slate-600">{activeBracket.description}</p>
        <Link
          href={`/best-phones-by-budget#${activeBracket.slug}`}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
        >
          See full {activeBracket.label} guide
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {matchingPhones.map((phone) => (
          <PhoneCard key={phone.id} phone={phone} />
        ))}
      </div>
    </div>
  );
}
