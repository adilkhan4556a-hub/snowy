"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { SMARTPHONES } from "@/data/smartphones";
import type { Smartphone } from "@/types/smartphone";

const STORAGE_KEY = "smartcompare_india_compare_slugs";
const MAX_COMPARE = 4;

interface CompareContextValue {
  compareSlugs: string[];
  comparePhones: Smartphone[];
  isFull: boolean;
  maxCompare: number;
  addPhone: (slug: string) => boolean;
  removePhone: (slug: string) => void;
  togglePhone: (slug: string) => void;
  clearAll: () => void;
  isSelected: (slug: string) => boolean;
  toastMessage: string | null;
  dismissToast: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (s): s is string => typeof s === "string" && SMARTPHONES.some((p) => p.slug === s)
          );
          setCompareSlugs(valid.slice(0, MAX_COMPARE));
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compareSlugs));
    } catch {
      // Ignore storage errors
    }
  }, [compareSlugs, hydrated]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const addPhone = useCallback((slug: string) => {
    let added = false;
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev;
      if (prev.length >= MAX_COMPARE) {
        setToastMessage(`You can compare up to ${MAX_COMPARE} smartphones at once.`);
        return prev;
      }
      added = true;
      const phone = SMARTPHONES.find((p) => p.slug === slug);
      setToastMessage(phone ? `Added ${phone.name} to compare.` : "Added to compare.");
      return [...prev, slug];
    });
    return added;
  }, []);

  const removePhone = useCallback((slug: string) => {
    setCompareSlugs((prev) => prev.filter((item) => item !== slug));
  }, []);

  const togglePhone = useCallback((slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) {
        const phone = SMARTPHONES.find((p) => p.slug === slug);
        setToastMessage(phone ? `Removed ${phone.name} from compare.` : "Removed from compare.");
        return prev.filter((item) => item !== slug);
      }
      if (prev.length >= MAX_COMPARE) {
        setToastMessage(`Limit reached: compare up to ${MAX_COMPARE} phones side by side.`);
        return prev;
      }
      const phone = SMARTPHONES.find((p) => p.slug === slug);
      setToastMessage(phone ? `Added ${phone.name} to compare.` : "Added to compare.");
      return [...prev, slug];
    });
  }, []);

  const clearAll = useCallback(() => {
    setCompareSlugs([]);
    setToastMessage("Comparison list cleared.");
  }, []);

  const isSelected = useCallback(
    (slug: string) => compareSlugs.includes(slug),
    [compareSlugs]
  );

  const comparePhones = compareSlugs
    .map((slug) => SMARTPHONES.find((p) => p.slug === slug))
    .filter((p): p is Smartphone => Boolean(p));

  return (
    <CompareContext.Provider
      value={{
        compareSlugs,
        comparePhones,
        isFull: compareSlugs.length >= MAX_COMPARE,
        maxCompare: MAX_COMPARE,
        addPhone,
        removePhone,
        togglePhone,
        clearAll,
        isSelected,
        toastMessage,
        dismissToast: () => setToastMessage(null),
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompare must be used inside CompareProvider");
  }
  return ctx;
}
