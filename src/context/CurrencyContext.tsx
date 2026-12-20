"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type DisplayCurrency = "INR" | "AED";

const STORAGE_KEY = "smartcompare_currency";
const DEFAULT_INR_PER_AED = 25.18;

const aedFormatter = new Intl.NumberFormat("en-AE", {
  style: "currency",
  currency: "AED",
  maximumFractionDigits: 0,
});

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

interface CurrencyContextValue {
  currency: DisplayCurrency;
  inrPerAed: number;
  rateSource: "live" | "fallback" | "custom";
  rateUpdatedAt: string | null;
  setCurrency: (c: DisplayCurrency) => void;
  toggleCurrency: () => void;
  setCustomRate: (rate: number) => void;
  resetRate: () => void;
  toAed: (inr: number) => number;
  toInr: (aed: number) => number;
  formatAed: (aed: number) => string;
  formatInr: (inr: number) => string;
  formatActive: (inrAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<DisplayCurrency>("INR");
  const [inrPerAed, setInrPerAed] = useState<number>(DEFAULT_INR_PER_AED);
  const [liveRate, setLiveRate] = useState<number>(DEFAULT_INR_PER_AED);
  const [rateSource, setRateSource] = useState<"live" | "fallback" | "custom">("fallback");
  const [rateUpdatedAt, setRateUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "INR" || saved === "AED") setCurrencyState(saved);
    } catch {
      // Ignore storage restrictions
    }

    let cancelled = false;
    fetch("/api/fx-rate")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || typeof data.inrPerAed !== "number") return;
        setLiveRate(data.inrPerAed);
        setInrPerAed(data.inrPerAed);
        setRateSource(data.source === "live" ? "live" : "fallback");
        setRateUpdatedAt(typeof data.updatedAt === "string" ? data.updatedAt : null);
      })
      .catch(() => {
        // Keep fallback rate
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const setCurrency = useCallback((next: DisplayCurrency) => {
    setCurrencyState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrency(currency === "INR" ? "AED" : "INR");
  }, [currency, setCurrency]);

  const setCustomRate = useCallback((rate: number) => {
    if (Number.isFinite(rate) && rate >= 1 && rate <= 200) {
      setInrPerAed(Math.round(rate * 100) / 100);
      setRateSource("custom");
    }
  }, []);

  const resetRate = useCallback(() => {
    setInrPerAed(liveRate);
    setRateSource(liveRate === DEFAULT_INR_PER_AED ? "fallback" : "live");
  }, [liveRate]);

  const toAed = useCallback((inr: number) => Math.round(inr / inrPerAed), [inrPerAed]);
  const toInr = useCallback((aed: number) => Math.round(aed * inrPerAed), [inrPerAed]);
  const formatAed = useCallback((aed: number) => aedFormatter.format(aed), []);
  const formatInr = useCallback((inr: number) => inrFormatter.format(inr), []);
  const formatActive = useCallback(
    (inrAmount: number) =>
      currency === "AED" ? aedFormatter.format(Math.round(inrAmount / inrPerAed)) : inrFormatter.format(inrAmount),
    [currency, inrPerAed]
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        inrPerAed,
        rateSource,
        rateUpdatedAt,
        setCurrency,
        toggleCurrency,
        setCustomRate,
        resetRate,
        toAed,
        toInr,
        formatAed,
        formatInr,
        formatActive,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used inside CurrencyProvider");
  }
  return ctx;
}
