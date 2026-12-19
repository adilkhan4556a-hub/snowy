import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Terms of use governing access to SmartCompare India, smartphone specs, pricing disclaimers, and external links.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <article className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Legal</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
          Terms and Conditions
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 20, 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p className="mt-2">
              By accessing or using SmartCompare India, you agree to comply with these Terms and
              Conditions. If you do not agree, please discontinue use of the website.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">
              2. Accuracy of Specifications &amp; INR Pricing
            </h2>
            <p className="mt-2">
              Smartphone specifications, bank offers, availability statuses, and Indian Rupee (₹)
              prices shown on SmartCompare India are indicative and compiled for informational
              comparison purposes. Retailers frequently adjust prices during sales and regional
              promotions; always verify final pricing, warranty, and variant details on the
              seller&apos;s checkout page before purchasing.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">3. Trademarks &amp; Ownership</h2>
            <p className="mt-2">
              All brand names, product names, logos, and trademarks (including Apple, Samsung,
              OnePlus, Xiaomi, Vivo, Realme, iQOO, Google, Motorola, and Nothing) belong to their
              respective owners. Mention of these names does not imply direct endorsement.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">4. Affiliate &amp; Ad Content</h2>
            <p className="mt-2">
              SmartCompare India displays clearly labeled advertisements, sponsored listings, and
              affiliate links to partner stores. Clicking these links may generate revenue for the
              platform at no additional cost to you.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">5. Limitation of Liability</h2>
            <p className="mt-2">
              SmartCompare India is provided on an &ldquo;as is&rdquo; basis. We shall not be liable
              for purchasing decisions, retailer fulfillment delays, pricing discrepancies, or
              indirect damages arising from reliance on content published on this site.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">6. Governing Law</h2>
            <p className="mt-2">
              These terms are governed by the laws of India, with exclusive jurisdiction vested in
              the competent courts of Bengaluru, Karnataka.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
