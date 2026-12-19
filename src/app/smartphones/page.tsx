import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getAllBrands, getAllSmartphones } from "@/lib/supabase/queries";
import { SmartphonesCatalog } from "@/components/SmartphonesCatalog";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Smartphones in India — Filter by Brand, Budget & Specs",
  description:
    "Browse and filter all 5G smartphones in India by brand, INR price range, RAM, battery capacity, and SmartCompare rating.",
};

export default async function SmartphonesPage() {
  const [phones, brands] = await Promise.all([getAllSmartphones(), getAllBrands()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Complete Catalog
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          All Smartphones in India
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Filter by brand, INR budget, RAM, or battery size and add up to 4 phones to compare side
          by side.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading smartphones...
          </div>
        }
      >
        <SmartphonesCatalog phones={phones} brands={brands} />
      </Suspense>
    </div>
  );
}
