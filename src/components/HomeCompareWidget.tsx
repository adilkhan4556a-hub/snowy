"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowRightLeft } from "lucide-react";
import type { Smartphone } from "@/types/smartphone";
import { POPULAR_COMPARISONS } from "@/data/smartphones";
import { PhoneVisual } from "@/components/PhoneVisual";
import { formatINR } from "@/lib/format";

interface HomeCompareWidgetProps {
  phones: Smartphone[];
}

export function HomeCompareWidget({ phones }: HomeCompareWidgetProps) {
  const router = useRouter();
  const [phoneA, setPhoneA] = useState(phones[0]?.slug ?? "");
  const [phoneB, setPhoneB] = useState(phones[1]?.slug ?? "");

  const selectedA = phones.find((p) => p.slug === phoneA) ?? phones[0];
  const selectedB = phones.find((p) => p.slug === phoneB) ?? phones[1];

  function handleCompare() {
    if (!phoneA || !phoneB) return;
    const slugs = phoneA === phoneB ? [phoneA] : [phoneA, phoneB];
    router.push(`/compare?phones=${slugs.join(",")}`);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Interactive dual picker */}
      <div className="min-w-0 max-w-full overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8 lg:col-span-7">
        <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          {/* Slot A */}
          <div className="flex min-w-0 flex-col items-center rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center">
            {selectedA && (
              <PhoneVisual
                name={selectedA.name}
                cameraStyle={selectedA.cameraStyle}
                color={selectedA.colors[0]}
                size="md"
                className="h-32 w-28"
              />
            )}
            <select
              aria-label="Select first smartphone to compare"
              value={phoneA}
              onChange={(e) => setPhoneA(e.target.value)}
              className="mt-3 w-full min-w-0 max-w-full truncate rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              {phones.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
            {selectedA && (
              <p className="mt-1.5 text-xs font-bold text-blue-700">
                {formatINR(selectedA.priceInr)}
              </p>
            )}
          </div>

          {/* VS badge */}
          <div className="mx-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-extrabold tracking-wide text-white shadow-md">
            VS
          </div>

          {/* Slot B */}
          <div className="flex min-w-0 flex-col items-center rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center">
            {selectedB && (
              <PhoneVisual
                name={selectedB.name}
                cameraStyle={selectedB.cameraStyle}
                color={selectedB.colors[0]}
                size="md"
                className="h-32 w-28"
              />
            )}
            <select
              aria-label="Select second smartphone to compare"
              value={phoneB}
              onChange={(e) => setPhoneB(e.target.value)}
              className="mt-3 w-full min-w-0 max-w-full truncate rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            >
              {phones.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
            {selectedB && (
              <p className="mt-1.5 text-xs font-bold text-blue-700">
                {formatINR(selectedB.priceInr)}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-xs text-slate-500">
            Compare display, chipset, cameras, battery, charging &amp; INR value side by side.
          </p>
          <button
            type="button"
            onClick={handleCompare}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 sm:w-auto"
          >
            <ArrowRightLeft className="h-4 w-4" />
            Compare Side by Side
          </button>
        </div>
      </div>

      {/* Popular head-to-head matchups */}
      <div className="flex min-w-0 flex-col justify-between gap-3 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Popular Comparisons
          </h3>
          <Link
            href="/compare"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            Open Compare Tool
          </Link>
        </div>
        <div className="flex flex-1 flex-col gap-3">
          {POPULAR_COMPARISONS.map((pair) => {
            const p1 = phones.find((p) => p.slug === pair.slugs[0]);
            const p2 = phones.find((p) => p.slug === pair.slugs[1]);
            if (!p1 || !p2) return null;
            return (
              <Link
                key={pair.title}
                href={`/compare?phones=${pair.slugs.join(",")}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 transition-all hover:border-blue-300 hover:bg-blue-50/40 hover:shadow-md hover:shadow-slate-900/5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex -space-x-2 shrink-0">
                    <PhoneVisual
                      name={p1.name}
                      cameraStyle={p1.cameraStyle}
                      color={p1.colors[0]}
                      size="sm"
                      className="h-11 w-10"
                    />
                    <PhoneVisual
                      name={p2.name}
                      cameraStyle={p2.cameraStyle}
                      color={p2.colors[0]}
                      size="sm"
                      className="h-11 w-10"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900 group-hover:text-blue-700">
                      {pair.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatINR(p1.priceInr)} vs {formatINR(p2.priceInr)}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-600" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
