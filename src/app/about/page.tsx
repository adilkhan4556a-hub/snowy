import Link from "next/link";
import type { Metadata } from "next";
import { Award, Scale, ShieldCheck, Smartphone, Target, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about SmartCompare India's mission, independent smartphone scoring methodology, and commitment to Indian consumers.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
          About SmartCompare India
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Helping India Choose Smarter Smartphones — Without Marketing Hype.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          SmartCompare India is an independent smartphone discovery and side-by-side comparison
          platform built specifically for Indian buyers. With dozens of new 5G smartphones launching
          every quarter across ₹9,000 to ₹1,50,000+ price brackets, comparing processors, display
          panels, camera sensors, and bank offers has become needlessly complex. We make that
          decision clear, fast, and data-driven.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Scale,
              title: "Apples-to-Apples Specs",
              text: "Every specification sheet is normalized so you can compare charging watts, RAM tiers, display tech, and 5G bands accurately.",
            },
            {
              icon: Target,
              title: "Built for India (INR)",
              text: "All pricing is displayed in Indian Rupees (₹) alongside offers commonly available on Amazon India, Flipkart, Croma, and brand stores.",
            },
            {
              icon: ShieldCheck,
              title: "Editorial Independence",
              text: "Sponsored listings and affiliate commissions never alter our SmartCompare Score or budget recommendations.",
            },
            {
              icon: Award,
              title: "Structured Scoring",
              text: "Our 10-point score weighs display, silicon, camera versatility, battery endurance, and real-world value for money.",
            },
            {
              icon: Smartphone,
              title: "Fast & Clean Experience",
              text: "We keep pages lightweight and uncluttered so comparing phones feels effortless on mobile data or desktop broadband.",
            },
            {
              icon: Users,
              title: "Scalable Community Platform",
              text: "Powered by Next.js and Supabase, ready for user wishlists, saved comparisons, and automated price-drop notifications.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5"
            >
              <item.icon className="h-6 w-6 text-blue-600" />
              <h2 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
          <h2 className="text-lg font-bold">How SmartCompare India Sustains Itself</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            SmartCompare India is free for every visitor. In the future and across select retailer
            links, we may earn a small affiliate commission when users purchase a smartphone through
            our partner links, alongside clearly labeled advertisements and sponsored placements.
            Read our full{" "}
            <Link href="/affiliate-disclosure" className="text-blue-400 underline">
              Affiliate Disclosure
            </Link>{" "}
            to learn more.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/compare"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Try Compare Tool
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-slate-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
