"use client";

import React, { useState, useEffect } from "react";
import { ArrowLeftRight, ExternalLink, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";

interface InlineCurrencyConverterProps {
  phoneName: string;
  priceInr: number;
}

/**
 * Rich inline INR ⇄ AED (Dubai Dirham) converter + one-click Dubai market rate search
 * displayed right next to the smartphone price on the details page.
 */
export function InlineCurrencyConverter({
  phoneName,
  priceInr,
}: InlineCurrencyConverterProps) {
  const {
    currency,
    inrPerAed,
    rateSource,
    setCurrency,
    setCustomRate,
    resetRate,
    toAed,
    formatAed,
    formatInr,
  } = useCurrency();

  const [showCustom, setShowCustom] = useState(false);
  const [customInput, setCustomInput] = useState(String(inrPerAed));
  const [dubaiQuery, setDubaiQuery] = useState(phoneName);
  const [aedDraft, setAedDraft] = useState(String(toAed(priceInr)));
  const [inrDraft, setInrDraft] = useState(String(priceInr));

  useEffect(() => {
    setCustomInput(String(inrPerAed));
  }, [inrPerAed]);

  useEffect(() => {
    setInrDraft(String(priceInr));
    setAedDraft(String(toAed(priceInr)));
    setDubaiQuery(phoneName);
  }, [priceInr, phoneName, toAed]);

  const encodedQuery = encodeURIComponent(`${dubaiQuery.trim() || phoneName} price dubai uae`);
  const encodedModel = encodeURIComponent(dubaiQuery.trim() || phoneName);

  const dubaiStores = [
    {
      name: "Google UAE",
      url: `https://www.google.com/search?q=${encodedQuery}&gl=ae`,
    },
    {
      name: "Amazon.ae",
      url: `https://www.amazon.ae/s?k=${encodedModel}`,
    },
    {
      name: "Noon UAE",
      url: `https://www.noon.com/uae-en/search/?q=${encodedModel}`,
    },
    {
      name: "Sharaf DG",
      url: `https://uae.sharafdg.com/?q=${encodedModel}`,
    },
  ];

  function handleInrInput(val: string) {
    setInrDraft(val);
    const num = Number(val);
    if (Number.isFinite(num) && num >= 0) {
      setAedDraft(String(Math.round(num / inrPerAed)));
    }
  }

  function handleAedInput(val: string) {
    setAedDraft(val);
    const num = Number(val);
    if (Number.isFinite(num) && num >= 0) {
      setInrDraft(String(Math.round(num * inrPerAed)));
    }
  }

  function applyCustomRate() {
    const num = Number(customInput);
    if (Number.isFinite(num) && num >= 1 && num <= 200) {
      setCustomRate(num);
      const inrNum = Number(inrDraft);
      if (Number.isFinite(inrNum) && inrNum >= 0) {
        setAedDraft(String(Math.round(inrNum / num)));
      }
      setShowCustom(false);
    }
  }

  return (
    <div className="mt-4 rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/70 via-white to-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-xs font-bold text-slate-900">
              INR ⇄ AED Currency Converter (Dubai)
            </p>
            <p className="text-[11px] text-slate-500">
              1 AED ≈ <strong>₹{inrPerAed.toFixed(2)}</strong>{" "}
              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold uppercase text-blue-700 ring-1 ring-blue-100">
                {rateSource === "live" ? "Live Rate" : rateSource === "custom" ? "Custom" : "Ref Rate"}
              </span>
            </p>
          </div>
        </div>

        {/* Instant global INR / AED switcher */}
        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setCurrency("INR")}
              className={`rounded-lg px-2.5 py-1 transition-colors ${
                currency === "INR" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ₹ INR
            </button>
            <button
              type="button"
              onClick={() => setCurrency("AED")}
              className={`rounded-lg px-2.5 py-1 transition-colors ${
                currency === "AED" ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              AED
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowCustom((v) => !v)}
            title="Edit exchange rate"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Custom exchange rate editor */}
      {showCustom && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-xs">
          <span className="font-semibold text-slate-600">1 AED = ₹</span>
          <input
            type="number"
            step="0.05"
            min="1"
            max="200"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="w-20 rounded-lg border border-slate-200 px-2 py-1 font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={applyCustomRate}
            className="rounded-lg bg-blue-600 px-3 py-1 font-semibold text-white hover:bg-blue-700"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => {
              resetRate();
              setShowCustom(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      )}

      {/* Bidirectional converter inputs */}
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            India (INR ₹)
          </label>
          <input
            type="number"
            value={inrDraft}
            onChange={(e) => handleInrInput(e.target.value)}
            aria-label="Amount in INR"
            className="mt-0.5 w-full bg-transparent text-sm font-extrabold text-slate-900 focus:outline-none"
          />
        </div>

        <span className="text-xs font-bold text-blue-600">⇄</span>

        <div className="rounded-xl border border-blue-200 bg-white px-3 py-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-500">
            Dubai (AED)
          </label>
          <input
            type="number"
            value={aedDraft}
            onChange={(e) => handleAedInput(e.target.value)}
            aria-label="Amount in AED"
            className="mt-0.5 w-full bg-transparent text-sm font-extrabold text-blue-700 focus:outline-none"
          />
        </div>
      </div>

      <p className="mt-2 text-[11px] text-slate-500">
        Converted estimate: <strong className="text-slate-900">{formatInr(priceInr)}</strong> ≈{" "}
        <strong className="text-blue-700">{formatAed(toAed(priceInr))}</strong> (actual Dubai retail
        rates vary with VAT &amp; offers).
      </p>

      {/* One-click Dubai Live Rate Search */}
      <div className="mt-3 border-t border-slate-200/80 pt-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={dubaiQuery}
              onChange={(e) => setDubaiQuery(e.target.value)}
              placeholder="Search model rate in Dubai..."
              aria-label="Search model price in Dubai"
              className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Live Dubai Rate:
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {dubaiStores.map((store) => (
            <a
              key={store.name}
              href={store.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
            >
              {store.name}
              <ExternalLink className="h-3 w-3 text-blue-600" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
