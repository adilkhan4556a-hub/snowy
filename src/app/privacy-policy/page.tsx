import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How SmartCompare India collects, uses, and protects your data in accordance with applicable Indian privacy standards.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <article className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Legal</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: December 20, 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-base font-bold text-slate-900">1. Overview</h2>
            <p className="mt-2">
              SmartCompare India respects your privacy and is committed to protecting personal data
              shared with us, aligned with the principles of India&apos;s Digital Personal Data
              Protection (DPDP) Act, 2023.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">2. Information We Collect</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Local Comparison State:</strong> Smartphones you add to the compare tray are
                stored locally in your browser&apos;s <code>localStorage</code> so your list persists
                across visits.
              </li>
              <li>
                <strong>Account Information (Optional):</strong> If you sign up using Supabase
                Authentication, we store your email address to save wishlists, price alerts, and
                comparisons.
              </li>
              <li>
                <strong>Contact &amp; Newsletter Forms:</strong> Name, email address, and message
                contents submitted voluntarily through our forms.
              </li>
              <li>
                <strong>Analytics &amp; Advertising Cookies:</strong> In the future, we may use
                privacy-conscious analytics and ad networks that set standard cookies to measure
                traffic and show relevant ads.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">3. How We Use Information</h2>
            <p className="mt-2">
              We use collected information solely to operate SmartCompare India, respond to support
              messages, deliver requested launch updates, prevent abuse, and improve smartphone
              recommendations. We do not sell personal email addresses to third-party data brokers.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">4. External Retailer Links</h2>
            <p className="mt-2">
              Clicking &ldquo;Check Price&rdquo; redirects you to third-party Indian retailers such
              as Amazon India, Flipkart, Croma, or official brand stores. Their privacy policies and
              cookie notices apply once you leave SmartCompare India.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-slate-900">5. Your Rights &amp; Contact</h2>
            <p className="mt-2">
              You may request access, correction, or deletion of any personal data associated with
              your account or inquiries by emailing{" "}
              <a href="mailto:hello@smartcompare.in" className="font-semibold text-blue-600 underline">
                hello@smartcompare.in
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
