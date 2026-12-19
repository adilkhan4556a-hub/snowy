import type { Metadata } from "next";
import { getLatestSmartphones } from "@/lib/supabase/queries";
import { LatestLaunchesView } from "@/components/LatestLaunchesView";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Latest Smartphone Launches in India",
  description:
    "Track newly launched and upcoming 5G smartphones in India organized by launch month with specs and INR starting prices.",
};

export default async function LatestLaunchesPage() {
  const latestPhones = await getLatestSmartphones();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
          India Release Calendar
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Latest Smartphone Launches
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Stay up to date with every new flagship, mid-range, and budget 5G smartphone launch across
          India with official starting prices in INR.
        </p>
      </div>

      <LatestLaunchesView phones={latestPhones} />
    </div>
  );
}
