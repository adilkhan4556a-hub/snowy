import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getAllSmartphones } from "@/lib/supabase/queries";
import { CompareClient } from "@/components/CompareClient";

export const metadata: Metadata = {
  title: "Compare Smartphones Side by Side in India",
  description:
    "Compare up to 4 smartphones side by side across display, processor, cameras, battery, charging, and INR pricing with automatic category winners.",
};

export default async function ComparePage() {
  const phones = await getAllSmartphones();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Interactive Tool
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Compare Smartphones Side by Side
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Compare up to 4 models simultaneously, highlight differences only, and share your exact
          comparison link.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading comparison tool...
          </div>
        }
      >
        <CompareClient allPhones={phones} />
      </Suspense>
    </div>
  );
}
