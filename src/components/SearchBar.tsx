"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X, ArrowRight, Sparkles } from "lucide-react";
import { SMARTPHONES } from "@/data/smartphones";
import { formatINR } from "@/lib/format";
import { PhoneVisual } from "@/components/PhoneVisual";

interface SearchBarProps {
  placeholder?: string;
  size?: "lg" | "sm";
  showQuickChips?: boolean;
  className?: string;
}

const QUICK_SEARCHES = [
  "Huawei Mate XT",
  "Mate 80 Pro",
  "Pura 90s Pro Max",
  "Vivo X500 Pro Max",
  "Vivo X Fold 6",
  "nova 14 Pro",
];

export function SearchBar({
  placeholder = "Search smartphones by model, brand, processor, or budget...",
  size = "lg",
  showQuickChips = false,
  className = "",
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SMARTPHONES.filter((p) => p.isTrending).slice(0, 5);

    const budgetMatch = q.match(/(?:under|below)\s*₹?\s*(\d+)(k)?/i);
    if (budgetMatch) {
      const num = parseInt(budgetMatch[1], 10);
      const maxPrice = budgetMatch[2] || num < 200 ? num * 1000 : num;
      return SMARTPHONES.filter((p) => p.priceInr <= maxPrice)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 6);
    }

    return SMARTPHONES.filter((p) => {
      const hay = [
        p.name,
        p.brandName,
        p.tagline,
        p.highlights?.processor ?? "",
        p.highlights?.network ?? "",
        ...p.bestFor,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    })
      .sort((a, b) => {
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        const wordRe = new RegExp(`\\b${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
        const score = (name: string, brand: string) => {
          if (name.startsWith(q)) return 4;
          if (wordRe.test(name)) return 3;
          if (brand.toLowerCase().startsWith(q)) return 2;
          if (name.includes(q)) return 1;
          return 0;
        };
        return score(bName, b.brandName) - score(aName, a.brandName) || b.rating - a.rating;
      })
      .slice(0, 6);
  }, [query]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (!trimmed) {
      router.push("/smartphones");
      return;
    }
    router.push(`/smartphones?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search
          className={`pointer-events-none absolute left-4 text-slate-400 ${
            size === "lg" ? "h-5 w-5 sm:left-5" : "h-4 w-4 left-3.5"
          }`}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          aria-label="Search smartphones"
          className={`w-full rounded-2xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 transition-all focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/12 ${
            size === "lg"
              ? "h-14 pl-12 pr-28 text-sm shadow-lg shadow-slate-900/6 sm:h-16 sm:pl-14 sm:pr-36 sm:text-base"
              : "h-10 rounded-xl pl-10 pr-10 text-sm"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className={`absolute flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 ${
              size === "lg" ? "right-24 sm:right-32" : "right-2.5"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {size === "lg" && (
          <button
            type="submit"
            className="absolute right-2 flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:right-2.5 sm:h-11 sm:px-5"
          >
            Search
          </button>
        )}
      </form>

      {/* Instant results dropdown */}
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/12">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              {query.trim() ? `Matches for "${query.trim()}"` : "Trending smartphones in India"}
            </span>
            <Link
              href={`/smartphones${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`}
              onClick={() => setOpen(false)}
              className="font-semibold text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>
          {results.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {results.map((phone) => (
                <li key={phone.id}>
                  <Link
                    href={`/smartphones/${phone.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-blue-50/60"
                  >
                    <PhoneVisual
                      name={phone.name}
                      cameraStyle={phone.cameraStyle}
                      color={phone.colors[0]}
                      size="sm"
                      className="h-12 w-11 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {phone.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {phone.highlights.ramGb}GB RAM • {phone.highlights.batteryMah}mAh •{" "}
                        {phone.highlights.processor}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold text-slate-900">
                        {formatINR(phone.priceInr)}
                      </p>
                      <p className="text-[11px] font-medium text-blue-600">
                        Score {phone.rating.toFixed(1)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-6 text-center text-sm text-slate-500">
              No smartphones matched &ldquo;{query}&rdquo;. Try searching by brand (Samsung, Apple,
              OnePlus) or &ldquo;Under ₹20,000&rdquo;.
            </div>
          )}
          {results.length > 0 && (
            <Link
              href={`/smartphones${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`}
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-1.5 border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-blue-600 hover:bg-blue-50"
            >
              Browse full catalog
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      {showQuickChips && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-medium text-slate-500">Popular:</span>
          {QUICK_SEARCHES.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setQuery(chip);
                setOpen(true);
              }}
              className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              {chip}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
