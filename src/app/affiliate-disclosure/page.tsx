import Link from "next/link";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description:
    "Full transparency on SmartCompare India's affiliate partnerships, sponsored listings, advertisements, and editorial independence.",
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <article className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Transparency</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
          Affiliate Disclosure
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 20, 2026</p>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-blue-900">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
          <p>
            <strong>In short:</strong> When you buy a smartphone through select links on
            SmartCompare India, we may earn a small referral commission from the retailer at{" "}
            <strong>no extra cost to you</strong>.
          </p>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">1. Affiliate Programs</h2>
            <p className="mt-2">
              SmartCompare India participates in (or is structured to participate in) affiliate
              marketing programs with major Indian e-commerce platforms and electronics retailers,
              including Amazon Associates India, Flipkart Affiliate Program, Croma, Reliance
              Digital, and direct brand stores.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">2. Advertisements &amp; Sponsored Listings</h2>
            <p className="mt-2">
              To keep our comparison tools free for everyone, some pages contain reserved
              advertisement placements or sponsored smartphone listings. Every paid or sponsored
              placement is explicitly marked with a <strong>&ldquo;Sponsored&rdquo;</strong> or{" "}
              <strong>&ldquo;Ad Ready&rdquo;</strong> label so readers can easily distinguish
              commercial content from organic recommendations.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">3. Editorial Independence</h2>
            <p className="mt-2">
              Affiliate commission rates never influence our SmartCompare Score, side-by-side spec
              tables, winner highlights, or budget rankings. Our pros and cons reflect real hardware
              trade-offs so you can purchase confidently.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">4. Questions?</h2>
            <p className="mt-2">
              If you have any questions about our monetization model or partnerships, please reach
              out via our{" "}
              <Link href="/contact" className="font-semibold text-blue-600 underline">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
