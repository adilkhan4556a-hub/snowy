"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Smartphone } from "lucide-react";
import { PRICE_BRACKETS } from "@/lib/format";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Smartphone className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <span className="block text-base font-extrabold tracking-tight text-white">
                  Smart<span className="text-blue-400">Compare</span>
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  India
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              India&apos;s independent smartphone specification, side-by-side comparison, and INR
              price discovery platform. Built to help every buyer choose the right 5G phone with
              confidence.
            </p>

            {/* Newsletter */}
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Weekly Launch &amp; Deal Digest
              </p>
              {subscribed ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Subscribed! We&apos;ll share top India smartphone launches each week.
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-2 flex max-w-sm gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    aria-label="Email for newsletter"
                    className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
                  >
                    Join
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/smartphones" className="text-slate-400 transition-colors hover:text-white">
                  All Smartphones
                </Link>
              </li>
              <li>
                <Link href="/brands" className="text-slate-400 transition-colors hover:text-white">
                  Popular Brands
                </Link>
              </li>
              <li>
                <Link href="/compare" className="text-slate-400 transition-colors hover:text-white">
                  Compare Phones
                </Link>
              </li>
              <li>
                <Link href="/latest-launches" className="text-slate-400 transition-colors hover:text-white">
                  Latest Launches
                </Link>
              </li>
              <li>
                <Link
                  href="/best-phones-by-budget"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Best by Budget
                </Link>
              </li>
            </ul>
          </div>

          {/* Price Brackets */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Phones by Budget (INR)
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PRICE_BRACKETS.map((bracket) => (
                <li key={bracket.slug}>
                  <Link
                    href={`/best-phones-by-budget#${bracket.slug}`}
                    className="text-slate-400 transition-colors hover:text-white"
                  >
                    Best Phones {bracket.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Company &amp; Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-slate-400 transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 transition-colors hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-slate-400 transition-colors hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/affiliate-disclosure"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Affiliate Disclosure
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} SmartCompare India. All product names and trademarks belong
            to their respective owners. Prices shown in INR (₹) are indicative.
          </p>
          <p className="inline-flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="h-4 w-4 text-blue-400" />
            <span>
              Reader-supported via{" "}
              <Link href="/affiliate-disclosure" className="text-blue-400 hover:underline">
                affiliate links
              </Link>
              . Editorial scores remain independent.
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
