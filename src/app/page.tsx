import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Flame,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  getAllSmartphones,
  getBrandCounts,
  getLatestSmartphones,
  getPopularBrands,
  getRecentlyLaunchedSmartphones,
  getTrendingSmartphones,
} from "@/lib/supabase/queries";
import { formatINR, formatLaunchDate } from "@/lib/format";
import { PHONE_SERIES_CATEGORIES } from "@/data/smartphones";
import { SearchBar } from "@/components/SearchBar";
import { PhoneCard } from "@/components/PhoneCard";
import { HomeCompareWidget } from "@/components/HomeCompareWidget";
import { HomeBudgetTabs } from "@/components/HomeBudgetTabs";
import { AdSlot } from "@/components/AdSlot";
import { PhoneVisual } from "@/components/PhoneVisual";

export const revalidate = 60;

export default async function HomePage() {
  const [allPhones, popularBrands, latestPhones, trendingPhones, recentPhones] =
    await Promise.all([
      getAllSmartphones(),
      getPopularBrands(),
      getLatestSmartphones(4),
      getTrendingSmartphones(4),
      getRecentlyLaunchedSmartphones(6),
    ]);

  const brandCounts = getBrandCounts(allPhones);

  return (
    <div className="pb-8">
      {/* 1. HERO + LARGE SEARCH BAR */}
      <section className="relative border-b border-slate-200/80 bg-gradient-to-b from-white via-blue-50/40 to-[#f6f8fb]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-14 text-center sm:px-6 sm:pb-20 sm:pt-20 lg:px-8">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>India&apos;s Smarter Smartphone Comparison Platform • Prices in INR (₹)</span>
          </div>

          <h1 className="animate-fade-up mt-6 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            Find the Right Smartphone.{" "}
            <span className="bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent">
              Compare Without Guesswork.
            </span>
          </h1>

          <p className="animate-fade-up mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Side-by-side 5G specs, independent ratings, verified INR prices from Amazon India &amp;
            Flipkart, and curated picks for every budget from ₹9,000 to ₹1.3 Lakh+.
          </p>

          <div className="animate-fade-up mx-auto mt-9 max-w-2xl">
            <SearchBar
              size="lg"
              placeholder="Search Vivo & Huawei smartphones (e.g. Mate XT, Pura 90s, X500 Pro Max)..."
              showQuickChips
            />
          </div>

          {/* Subtle platform stats */}
          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4 border-t border-slate-200/80 pt-7">
            <div>
              <p className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                {allPhones.length}+
              </p>
              <p className="text-xs font-medium text-slate-500">Tracked 5G Models</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                {popularBrands.length}
              </p>
              <p className="text-xs font-medium text-slate-500">Major Indian Brands</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-slate-900 sm:text-2xl">Up to 4</p>
              <p className="text-xs font-medium text-slate-500">Phones Side by Side</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR BRANDS */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Popular Brands
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore top smartphone manufacturers selling across India.
            </p>
          </div>
          <Link
            href="/brands"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          >
            All brands
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {popularBrands.map((brand) => (
            <Link
              key={brand.slug}
              href={`/brands/${brand.slug}`}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md hover:shadow-slate-900/5"
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow-sm transition-transform group-hover:scale-105"
                style={{ backgroundColor: brand.accentColor }}
              >
                {brand.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900 group-hover:text-blue-700">
                  {brand.name}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  {brandCounts[brand.slug] ?? 0}{" "}
                  {(brandCounts[brand.slug] ?? 0) === 1 ? "phone" : "phones"}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Browse by Series Categories */}
        <div className="mt-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Browse by Series Category
          </p>
          <div className="flex flex-wrap gap-2">
            {PHONE_SERIES_CATEGORIES.filter((s) => s !== "All Series").map((series) => {
              const count = allPhones.filter((p) =>
                p.bestFor.some((t) => t.toLowerCase() === series.toLowerCase())
              ).length;
              return (
                <Link
                  key={series}
                  href={`/smartphones?series=${encodeURIComponent(series)}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                >
                  <span>{series}</span>
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                    {count}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. LATEST SMARTPHONES */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Sparkles className="h-3.5 w-3.5" />
              Fresh Releases
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              Latest Smartphones
            </h2>
          </div>
          <Link
            href="/latest-launches"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
          >
            View latest launches
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {latestPhones.map((phone) => (
            <PhoneCard key={phone.id} phone={phone} showLaunchDate />
          ))}
        </div>
      </section>

      {/* Monetization-ready leaderboard ad slot */}
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <AdSlot label="Advertisement Slot (728×90 / Responsive Leaderboard) • Future AdSense & brand partner unit" />
      </div>

      {/* 4. TRENDING SMARTPHONES */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Flame className="h-3.5 w-3.5" />
              Most Compared This Week
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              Trending Smartphones
            </h2>
          </div>
          <Link
            href="/smartphones?sort=popular"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
          >
            Explore all smartphones
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trendingPhones.map((phone) => (
            <PhoneCard key={phone.id} phone={phone} />
          ))}
        </div>
      </section>

      {/* 5. COMPARE SMARTPHONES SECTION */}
      <section className="mt-16 border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
                <Scale className="h-3.5 w-3.5" />
                Side-by-Side Specs
              </div>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Compare Smartphones
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Select any two phones below to highlight winners across display, camera, battery,
                and price in INR.
              </p>
            </div>
            <Link
              href="/compare"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
            >
              Compare up to 4 phones
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <HomeCompareWidget phones={allPhones} />
        </div>
      </section>

      {/* 6. BEST PHONES BY PRICE RANGE */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <TrendingUp className="h-3.5 w-3.5" />
              Curated INR Brackets
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              Best Phones by Price Range
            </h2>
          </div>
          <Link
            href="/best-phones-by-budget"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
          >
            All budget guides
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <HomeBudgetTabs phones={allPhones} />
      </section>

      {/* 7. RECENTLY LAUNCHED PHONES */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <CalendarClock className="h-3.5 w-3.5" />
              Launch Calendar
            </div>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              Recently Launched Phones in India
            </h2>
          </div>
          <Link
            href="/latest-launches"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
          >
            See full launch timeline
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recentPhones.map((phone) => (
            <Link
              key={phone.id}
              href={`/smartphones/${phone.slug}`}
              className="group flex min-w-0 max-w-full items-center gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-md hover:shadow-slate-900/5"
            >
              <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-50">
                <PhoneVisual
                  name={phone.name}
                  cameraStyle={phone.cameraStyle}
                  color={phone.colors[0]}
                  size="sm"
                  className="h-16 w-14"
                />
              </div>
              <div className="min-w-0 flex-1 overflow-hidden">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                    {formatLaunchDate(phone.launchDate)}
                  </span>
                  {phone.status === "new" && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                      Just launched
                    </span>
                  )}
                </div>
                <h3 className="mt-1 truncate text-sm font-bold text-slate-900 group-hover:text-blue-700">
                  {phone.name}
                </h3>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {phone.highlights.processor} • {phone.highlights.batteryMah}mAh
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900">
                  {formatINR(phone.priceInr)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Editorial trust banner */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-3xl bg-slate-900 p-8 text-white sm:grid-cols-3 sm:p-10">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-blue-400" />
            <div>
              <h3 className="text-sm font-bold">Independent Scoring</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                SmartCompare scores weigh display, silicon, optics, battery, and INR value
                objectively—never boosted by ads or sponsored placements.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-blue-400" />
            <div>
              <h3 className="text-sm font-bold">India-First INR Pricing</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Every variant, bank offer, and 5G band detail is tailored for buyers on Amazon
                India, Flipkart, Croma, and brand stores.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Scale className="mt-0.5 h-6 w-6 shrink-0 text-blue-400" />
            <div>
              <h3 className="text-sm font-bold">Transparent Monetization</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Sponsored items and affiliate links are clearly disclosed.{" "}
                <Link href="/affiliate-disclosure" className="text-blue-400 underline">
                  Read our disclosure
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
