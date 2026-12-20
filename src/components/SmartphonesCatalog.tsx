"use client";

import React, { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, List, RotateCcw, Search, SlidersHorizontal, Star } from "lucide-react";
import Link from "next/link";
import type { Brand, Smartphone } from "@/types/smartphone";
import { PRICE_BRACKETS, formatINR } from "@/lib/format";
import { PHONE_SERIES_CATEGORIES } from "@/data/smartphones";
import { PhoneCard } from "@/components/PhoneCard";
import { PhoneVisual } from "@/components/PhoneVisual";
import { useCompare } from "@/context/CompareContext";

interface SmartphonesCatalogProps {
  phones: Smartphone[];
  brands: Brand[];
}

type SortOption = "popular" | "latest" | "price-asc" | "price-desc" | "rating";

export function SmartphonesCatalog({ phones, brands }: SmartphonesCatalogProps) {
  const searchParams = useSearchParams();
  const { isSelected, togglePhone } = useCompare();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const b = searchParams.get("brand");
    return b ? [b] : [];
  });
  const [selectedSeries, setSelectedSeries] = useState<string>(
    () => searchParams.get("series") ?? "All Series"
  );
  const [priceBracket, setPriceBracket] = useState<string>("all");
  const [minRam, setMinRam] = useState<number>(0);
  const [minBattery, setMinBattery] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>(() => {
    const s = searchParams.get("sort");
    if (s === "popular" || s === "latest" || s === "price-asc" || s === "price-desc" || s === "rating") {
      return s;
    }
    return "popular";
  });
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) setQuery(qParam);
    const sParam = searchParams.get("series");
    if (sParam) setSelectedSeries(sParam);
  }, [searchParams]);

  function toggleBrand(slug: string) {
    setSelectedBrands((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  }

  function resetFilters() {
    setQuery("");
    setSelectedBrands([]);
    setSelectedSeries("All Series");
    setPriceBracket("all");
    setMinRam(0);
    setMinBattery(0);
    setSortBy("popular");
  }

  const filteredPhones = useMemo(() => {
    const q = query.trim().toLowerCase();
    const bracket = PRICE_BRACKETS.find((b) => b.slug === priceBracket);

    const budgetMatch = q.match(/(?:under|below)\s*₹?\s*(\d+)(k)?/i);

    const list = phones.filter((p) => {
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brandSlug)) return false;
      if (
        selectedSeries !== "All Series" &&
        !p.bestFor.some((tag) => tag.toLowerCase() === selectedSeries.toLowerCase())
      ) {
        return false;
      }
      if (bracket) {
        if (bracket.slug.startsWith("under-")) {
          if (p.priceInr > bracket.max) return false;
        } else if (p.priceInr < bracket.min || p.priceInr > bracket.max) {
          return false;
        }
      }
      if (minRam > 0 && p.highlights.ramGb < minRam) return false;
      if (minBattery > 0 && p.highlights.batteryMah < minBattery) return false;

      if (q) {
        if (budgetMatch) {
          const num = parseInt(budgetMatch[1], 10);
          const maxPrice = budgetMatch[2] || num < 200 ? num * 1000 : num;
          if (p.priceInr > maxPrice) return false;
        } else {
          const hay = [
            p.name,
            p.brandName,
            p.tagline,
            p.highlights.processor,
            p.highlights.os,
            ...p.bestFor,
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "latest":
          return new Date(b.launchDate).getTime() - new Date(a.launchDate).getTime();
        case "price-asc":
          return a.priceInr - b.priceInr;
        case "price-desc":
          return b.priceInr - a.priceInr;
        case "rating":
          return b.rating - a.rating;
        case "popular":
        default:
          return b.reviewCount - a.reviewCount;
      }
    });
  }, [phones, query, selectedBrands, selectedSeries, priceBracket, minRam, minBattery, sortBy]);

  const activeFilterCount =
    selectedBrands.length +
    (selectedSeries !== "All Series" ? 1 : 0) +
    (priceBracket !== "all" ? 1 : 0) +
    (minRam > 0 ? 1 : 0) +
    (minBattery > 0 ? 1 : 0) +
    (query.trim() ? 1 : 0);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Sidebar filters */}
      <aside
        className={`min-w-0 lg:col-span-3 ${showFiltersMobile ? "block" : "hidden lg:block"}`}
        aria-label="Smartphone filters"
      >
        <div className="sticky top-20 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <SlidersHorizontal className="h-4 w-4 text-blue-600" />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                  {activeFilterCount}
                </span>
              )}
            </h2>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          {/* Search input */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Keyword
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Model, chip, feature..."
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Price bracket */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Price Range (INR)
            </label>
            <div className="space-y-1.5">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs text-slate-700 hover:bg-slate-50">
                <input
                  type="radio"
                  name="priceBracket"
                  checked={priceBracket === "all"}
                  onChange={() => setPriceBracket("all")}
                  className="accent-blue-600"
                />
                All Prices
              </label>
              {PRICE_BRACKETS.map((b) => (
                <label
                  key={b.slug}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
                >
                  <input
                    type="radio"
                    name="priceBracket"
                    checked={priceBracket === b.slug}
                    onChange={() => setPriceBracket(b.slug)}
                    className="accent-blue-600"
                  />
                  {b.label}
                </label>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Brand
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {brands.map((brand) => {
                const checked = selectedBrands.includes(brand.slug);
                return (
                  <button
                    key={brand.slug}
                    type="button"
                    onClick={() => toggleBrand(brand.slug)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                      checked
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {brand.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RAM */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Minimum RAM
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[0, 6, 8, 12, 16].map((ram) => (
                <button
                  key={ram}
                  type="button"
                  onClick={() => setMinRam(ram)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    minRam === ram
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 text-slate-600 hover:border-blue-300"
                  }`}
                >
                  {ram === 0 ? "Any" : `${ram}GB+`}
                </button>
              ))}
            </div>
          </div>

          {/* Battery */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Minimum Battery
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[0, 5000, 5500, 6000].map((bat) => (
                <button
                  key={bat}
                  type="button"
                  onClick={() => setMinBattery(bat)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    minBattery === bat
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 text-slate-600 hover:border-blue-300"
                  }`}
                >
                  {bat === 0 ? "Any" : `${bat / 1000}K+ mAh`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main results */}
      <div className="min-w-0 lg:col-span-9">
        {/* Series category pills */}
        <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar md:flex-wrap md:overflow-x-visible">
          {PHONE_SERIES_CATEGORIES.map((series) => {
            const active = selectedSeries === series;
            return (
              <button
                key={series}
                type="button"
                onClick={() => setSelectedSeries(series)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700"
                }`}
              >
                {series}
              </button>
            );
          })}
        </div>

        {/* Toolbar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowFiltersMobile((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-blue-600" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>
            <p className="text-sm text-slate-600">
              Showing <strong className="text-slate-900">{filteredPhones.length}</strong> of{" "}
              {phones.length} smartphones
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Sort smartphones"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="popular">Sort: Most Popular</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="latest">Sort: Latest Launch</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <div className="hidden items-center rounded-lg border border-slate-200 p-0.5 sm:flex">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={`rounded-md p-1.5 ${
                  viewMode === "grid"
                    ? "bg-blue-600 text-white"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode("list")}
                className={`rounded-md p-1.5 ${
                  viewMode === "list"
                    ? "bg-blue-600 text-white"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty state */}
        {filteredPhones.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-bold text-slate-900">No smartphones match your filters</p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing one or more filters to explore more 5G smartphones in India.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Reset all filters
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredPhones.map((phone) => (
              <PhoneCard key={phone.id} phone={phone} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPhones.map((phone) => {
              const selected = isSelected(phone.slug);
              return (
                <article
                  key={phone.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-md sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/smartphones/${phone.slug}`}
                    className="flex h-28 w-24 shrink-0 items-center justify-center rounded-xl bg-slate-50"
                  >
                    <PhoneVisual
                      name={phone.name}
                      cameraStyle={phone.cameraStyle}
                      color={phone.colors[0]}
                      size="sm"
                      className="h-24 w-20"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                        {phone.brandName}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-800">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {phone.rating.toFixed(1)}
                      </span>
                    </div>
                    <Link href={`/smartphones/${phone.slug}`}>
                      <h3 className="mt-1 text-base font-bold text-slate-900 hover:text-blue-700">
                        {phone.name}
                      </h3>
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">{phone.tagline}</p>
                    <p className="mt-2 text-xs text-slate-600">
                      <strong>{phone.highlights?.processor || "5G Octa-Core"}</strong> •{" "}
                      {phone.highlights?.ramGb ?? 8}GB/{phone.highlights?.storageGb ?? 128}GB •{" "}
                      {phone.highlights?.display || "AMOLED"} •{" "}
                      {typeof phone.highlights?.batteryMah === "number"
                        ? `${phone.highlights.batteryMah.toLocaleString("en-IN")} mAh`
                        : phone.highlights?.battery || "5,000 mAh"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <p className="text-lg font-extrabold text-slate-900">
                      {formatINR(phone.priceInr)}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => togglePhone(phone.slug)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                          selected
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-700 hover:border-blue-300"
                        }`}
                      >
                        {selected ? "Added" : "+ Compare"}
                      </button>
                      <Link
                        href={`/smartphones/${phone.slug}`}
                        className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
