"use client";

import React, { useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Plus, Share2, Star, Trophy, X } from "lucide-react";
import type { Smartphone } from "@/types/smartphone";
import { POPULAR_COMPARISONS } from "@/data/smartphones";
import { formatINR, formatLaunchDate } from "@/lib/format";
import { PhoneVisual } from "@/components/PhoneVisual";
import { useCurrency } from "@/context/CurrencyContext";

interface CompareClientProps {
  allPhones: Smartphone[];
}

interface CompareRowDef {
  label: string;
  getValue: (p: Smartphone) => string;
  getNumeric?: (p: Smartphone) => number;
  prefer?: "higher" | "lower";
}

interface CompareGroupDef {
  title: string;
  rows: CompareRowDef[];
}

const COMPARE_GROUPS: CompareGroupDef[] = [
  {
    title: "Overview & Value",
    rows: [
      {
        label: "Price in India (INR)",
        getValue: (p) => formatINR(p.priceInr),
        getNumeric: (p) => p.priceInr,
        prefer: "lower",
      },
      {
        label: "SmartCompare Score",
        getValue: (p) => `${p.rating.toFixed(1)} / 10`,
        getNumeric: (p) => p.rating,
        prefer: "higher",
      },
      {
        label: "Launch Date",
        getValue: (p) => formatLaunchDate(p.launchDate),
      },
      {
        label: "Best For",
        getValue: (p) => p.bestFor.join(", "),
      },
    ],
  },
  {
    title: "Display",
    rows: [
      {
        label: "Screen Summary",
        getValue: (p) => p.highlights.display,
      },
      {
        label: "Screen Size",
        getValue: (p) => `${p.highlights.screenSizeInches} inches`,
        getNumeric: (p) => p.highlights.screenSizeInches,
      },
      {
        label: "Refresh Rate",
        getValue: (p) => `${p.highlights.refreshRateHz} Hz`,
        getNumeric: (p) => p.highlights.refreshRateHz,
        prefer: "higher",
      },
      {
        label: "Protection",
        getValue: (p) => p.specs.display.Protection ?? "Standard Glass",
      },
    ],
  },
  {
    title: "Performance & Software",
    rows: [
      {
        label: "Processor",
        getValue: (p) => p.highlights.processor,
      },
      {
        label: "Base RAM",
        getValue: (p) => `${p.highlights.ramGb} GB`,
        getNumeric: (p) => p.highlights.ramGb,
        prefer: "higher",
      },
      {
        label: "Base Storage",
        getValue: (p) =>
          p.highlights.storageGb === 1024 ? "1 TB" : `${p.highlights.storageGb} GB`,
        getNumeric: (p) => p.highlights.storageGb,
        prefer: "higher",
      },
      {
        label: "Operating System",
        getValue: (p) => p.highlights.os,
      },
      {
        label: "Performance Score",
        getValue: (p) => `${p.scores.performance.toFixed(1)} / 10`,
        getNumeric: (p) => p.scores.performance,
        prefer: "higher",
      },
    ],
  },
  {
    title: "Cameras",
    rows: [
      {
        label: "Rear Camera Setup",
        getValue: (p) => p.highlights.rearCamera,
      },
      {
        label: "Main Sensor MP",
        getValue: (p) => `${p.highlights.mainCameraMp} MP`,
        getNumeric: (p) => p.highlights.mainCameraMp,
        prefer: "higher",
      },
      {
        label: "Front Camera",
        getValue: (p) => p.highlights.frontCamera,
      },
      {
        label: "Camera Score",
        getValue: (p) => `${p.scores.camera.toFixed(1)} / 10`,
        getNumeric: (p) => p.scores.camera,
        prefer: "higher",
      },
    ],
  },
  {
    title: "Battery & Charging",
    rows: [
      {
        label: "Battery Capacity",
        getValue: (p) =>
          typeof p.highlights?.batteryMah === "number"
            ? `${p.highlights.batteryMah.toLocaleString("en-IN")} mAh`
            : p.highlights?.battery || "5,000 mAh",
        getNumeric: (p) =>
          typeof p.highlights?.batteryMah === "number" ? p.highlights.batteryMah : 0,
        prefer: "higher",
      },
      {
        label: "Wired Charging",
        getValue: (p) =>
          typeof p.highlights?.chargingWatts === "number"
            ? `${p.highlights.chargingWatts}W`
            : p.highlights?.charging || "—",
        getNumeric: (p) =>
          typeof p.highlights?.chargingWatts === "number" ? p.highlights.chargingWatts : 0,
        prefer: "higher",
      },
      {
        label: "Charger in Box",
        getValue: (p) => p.specs.battery["Charger in Box"] ?? "Check retailer",
      },
    ],
  },
  {
    title: "Design & Connectivity",
    rows: [
      {
        label: "Weight",
        getValue: (p) => `${p.highlights.weightGrams} g`,
        getNumeric: (p) => p.highlights.weightGrams,
        prefer: "lower",
      },
      {
        label: "IP Rating",
        getValue: (p) => p.highlights.ipRating,
      },
      {
        label: "Network",
        getValue: (p) => p.highlights.network,
      },
      {
        label: "NFC",
        getValue: (p) => p.specs.connectivity.NFC ?? "No",
      },
      {
        label: "3.5mm Headphone Jack",
        getValue: (p) => p.specs.audioAndSecurity["3.5mm Jack"] ?? "No",
      },
    ],
  },
];

export function CompareClient({ allPhones }: CompareClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [copied, setCopied] = useState(false);
  const { currency, toAed, formatAed } = useCurrency();

  const initialSlugs = useMemo(() => {
    const raw = searchParams.get("phones");
    if (raw) {
      const parsed = raw
        .split(",")
        .map((s) => s.trim())
        .filter((s) => allPhones.some((p) => p.slug === s));
      if (parsed.length > 0) return Array.from(new Set(parsed)).slice(0, 4);
    }
    return ["vivo-x500-pro-max-5g", "vivo-x500-pro-5g"];
  }, [searchParams, allPhones]);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(initialSlugs);

  useEffect(() => {
    setSelectedSlugs(initialSlugs);
  }, [initialSlugs]);

  function updateSlugs(next: string[]) {
    const clean = Array.from(new Set(next)).slice(0, 4);
    setSelectedSlugs(clean);
    router.replace(clean.length > 0 ? `/compare?phones=${clean.join(",")}` : "/compare", {
      scroll: false,
    });
  }

  function addPhone(slug: string) {
    if (!slug || selectedSlugs.includes(slug) || selectedSlugs.length >= 4) return;
    updateSlugs([...selectedSlugs, slug]);
  }

  function replacePhone(index: number, newSlug: string) {
    const copy = [...selectedSlugs];
    copy[index] = newSlug;
    updateSlugs(copy);
  }

  function removePhone(slug: string) {
    updateSlugs(selectedSlugs.filter((s) => s !== slug));
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  const phones = selectedSlugs
    .map((slug) => allPhones.find((p) => p.slug === slug))
    .filter((p): p is Smartphone => Boolean(p));

  const availableToAdd = allPhones.filter((p) => !selectedSlugs.includes(p.slug));

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={onlyDifferences}
            onChange={(e) => setOnlyDifferences(e.target.checked)}
            className="h-4 w-4 rounded accent-blue-600"
          />
          Highlight differences only
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5 text-blue-600" />}
            {copied ? "Link copied!" : "Share Comparison"}
          </button>
          <span className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
            {phones.length} / 4 Selected
          </span>
        </div>
      </div>

      {/* Popular comparison presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">Quick presets:</span>
        {POPULAR_COMPARISONS.map((pair) => (
          <button
            key={pair.title}
            type="button"
            onClick={() => updateSlugs(pair.slugs)}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            {pair.title}
          </button>
        ))}
      </div>

      {/* Comparison Matrix */}
      <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 align-top">
              <th className="w-48 p-5 text-xs font-bold uppercase tracking-wider text-slate-500 sm:w-56">
                Specification
                <p className="mt-2 font-normal normal-case text-slate-400">
                  Green trophy marks the category winner among selected phones.
                </p>
              </th>

              {phones.map((phone, idx) => (
                <th key={phone.id} className="min-w-[200px] border-l border-slate-200 p-4 text-center">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => removePhone(phone.slug)}
                      aria-label={`Remove ${phone.name}`}
                      className="rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <Link href={`/smartphones/${phone.slug}`} className="inline-block">
                    <PhoneVisual
                      name={phone.name}
                      cameraStyle={phone.cameraStyle}
                      color={phone.colors[0]}
                      size="md"
                      className="mx-auto h-32 w-28"
                    />
                  </Link>

                  <select
                    aria-label={`Swap smartphone ${idx + 1}`}
                    value={phone.slug}
                    onChange={(e) => replacePhone(idx, e.target.value)}
                    className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {allPhones.map((opt) => (
                      <option
                        key={opt.id}
                        value={opt.slug}
                        disabled={selectedSlugs.includes(opt.slug) && opt.slug !== phone.slug}
                      >
                        {opt.name}
                      </option>
                    ))}
                  </select>

                  <p className="mt-2 text-lg font-extrabold text-slate-950">
                    {currency === "AED" ? formatAed(toAed(phone.priceInr)) : formatINR(phone.priceInr)}
                  </p>
                  <p className="text-[11px] font-semibold text-blue-700">
                    {currency === "AED" ? formatINR(phone.priceInr) : `≈ ${formatAed(toAed(phone.priceInr))}`}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {phone.rating.toFixed(1)}
                  </span>
                </th>
              ))}

              {/* Empty slot to add another phone */}
              {phones.length < 4 && (
                <th className="min-w-[200px] border-l border-dashed border-slate-300 bg-slate-50/40 p-5 text-center align-middle">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Plus className="h-6 w-6" />
                  </div>
                  <p className="mt-3 text-xs font-bold text-slate-700">Add a Smartphone</p>
                  <select
                    aria-label="Add another smartphone to compare"
                    defaultValue=""
                    onChange={(e) => {
                      addPhone(e.target.value);
                      e.target.value = "";
                    }}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="">Choose model...</option>
                    {availableToAdd.map((opt) => (
                      <option key={opt.id} value={opt.slug}>
                        {opt.name} ({formatINR(opt.priceInr)})
                      </option>
                    ))}
                  </select>
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {COMPARE_GROUPS.map((group) => {
              const visibleRows = group.rows.filter((row) => {
                if (!onlyDifferences || phones.length <= 1) return true;
                const values = new Set(phones.map((p) => row.getValue(p)));
                return values.size > 1;
              });
              if (visibleRows.length === 0) return null;

              return (
                <React.Fragment key={group.title}>
                  <tr className="border-y border-slate-200 bg-slate-100/70">
                    <td
                      colSpan={phones.length + 1 + (phones.length < 4 ? 1 : 0)}
                      className="px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-blue-700"
                    >
                      {group.title}
                    </td>
                  </tr>

                  {visibleRows.map((row) => {
                    let bestNumeric: number | null = null;
                    if (row.getNumeric && row.prefer && phones.length > 1) {
                      const nums = phones.map((p) => row.getNumeric!(p));
                      const allEqual = new Set(nums).size === 1;
                      if (!allEqual) {
                        bestNumeric =
                          row.prefer === "higher" ? Math.max(...nums) : Math.min(...nums);
                      }
                    }

                    return (
                      <tr
                        key={row.label}
                        className="border-b border-slate-100 transition-colors hover:bg-slate-50/70"
                      >
                        <td className="p-4 text-xs font-semibold text-slate-600">{row.label}</td>
                        {phones.map((phone) => {
                          const value = row.getValue(phone);
                          const isWinner =
                            bestNumeric !== null &&
                            row.getNumeric &&
                            row.getNumeric(phone) === bestNumeric;
                          return (
                            <td
                              key={`${phone.id}-${row.label}`}
                              className={`border-l border-slate-100 p-4 text-center text-sm ${
                                isWinner
                                  ? "bg-emerald-50/60 font-bold text-emerald-800"
                                  : "font-medium text-slate-900"
                              }`}
                            >
                              <div className="inline-flex items-center justify-center gap-1.5">
                                <span>{value}</span>
                                {isWinner && (
                                  <Trophy
                                    className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                                    aria-label="Category winner"
                                  />
                                )}
                              </div>
                            </td>
                          );
                        })}
                        {phones.length < 4 && (
                          <td className="border-l border-dashed border-slate-200 bg-slate-50/20" />
                        )}
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
