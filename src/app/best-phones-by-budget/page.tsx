import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRightLeft, Award } from "lucide-react";
import { getAllSmartphones } from "@/lib/supabase/queries";
import { PRICE_BRACKETS } from "@/lib/format";
import { PhoneCard } from "@/components/PhoneCard";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Best Smartphones by Budget in India (INR)",
  description:
    "Curated picks for the best smartphones under ₹10,000, ₹15,000, ₹20,000, ₹30,000, ₹50,000, and flagship phones above ₹50,000 in India.",
};

export default async function BestPhonesByBudgetPage() {
  const allPhones = await getAllSmartphones();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Smart Buyer Guides
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Best Phones by Budget in India
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Independent recommendations ranked by SmartCompare overall score, display quality,
          processor speed, battery endurance, and real INR value.
        </p>

        {/* Jump links */}
        <div className="mt-6 flex flex-wrap gap-2">
          {PRICE_BRACKETS.map((b) => (
            <a
              key={b.slug}
              href={`#${b.slug}`}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              {b.label}
            </a>
          ))}
        </div>
      </div>

      <div className="space-y-14">
        {PRICE_BRACKETS.map((bracket) => {
          const phones = allPhones
            .filter((p) => p.priceInr >= bracket.min && p.priceInr <= bracket.max)
            .sort((a, b) => b.rating - a.rating);

          const topPairSlugs = phones.slice(0, 2).map((p) => p.slug);

          return (
            <section
              key={bracket.slug}
              id={bracket.slug}
              className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
                    <Award className="h-4 w-4" />
                    Curated Bracket
                  </div>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                    Best Phones {bracket.label}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{bracket.description}</p>
                </div>

                {topPairSlugs.length >= 2 && (
                  <Link
                    href={`/compare?phones=${topPairSlugs.join(",")}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5" />
                    Compare Top 2 Picks
                  </Link>
                )}
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {phones.map((phone, idx) => (
                  <div key={phone.id} className="relative flex flex-col">
                    {idx === 0 && (
                      <div className="mb-2 inline-flex w-fit items-center gap-1 rounded-full bg-slate-900 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        #1 Top Pick • {bracket.shortLabel}
                      </div>
                    )}
                    <div className="flex-1">
                      <PhoneCard phone={phone} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
