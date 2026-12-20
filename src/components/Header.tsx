"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRightLeft, Menu, Smartphone, User, X } from "lucide-react";
import { useCompare } from "@/context/CompareContext";
import { useCurrency } from "@/context/CurrencyContext";
import { AuthModal } from "@/components/AuthModal";

const NAV_LINKS = [
  { href: "/smartphones", label: "Smartphones" },
  { href: "/brands", label: "Brands" },
  { href: "/compare", label: "Compare" },
  { href: "/latest-launches", label: "Latest Launches" },
  { href: "/best-phones-by-budget", label: "Best by Budget" },
];

export function Header() {
  const pathname = usePathname();
  const { compareSlugs } = useCompare();
  const { currency, toggleCurrency } = useCurrency();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const compareHref =
    compareSlugs.length > 0 ? `/compare?phones=${compareSlugs.join(",")}` : "/compare";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-slate-900 text-white shadow-sm">
              <Smartphone className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-slate-900">
                Smart<span className="text-blue-600">Compare</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                India
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(`${link.href}/`));
              return (
                <Link
                  key={link.href}
                  href={link.href === "/compare" ? compareHref : link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleCurrency}
              title="Switch site prices between India INR and Dubai AED"
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/80 px-2.5 py-2 text-[11px] font-bold text-blue-700 transition-colors hover:bg-blue-100"
            >
              <span>{currency === "INR" ? "₹ INR" : "AED"}</span>
              <span className="text-blue-400">⇄</span>
              <span className="text-slate-500">{currency === "INR" ? "AED" : "₹"}</span>
            </button>

            <Link
              href={compareHref}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <ArrowRightLeft className="h-3.5 w-3.5 text-blue-600" />
              <span className="hidden sm:inline">Compare</span>
              {compareSlugs.length > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                  {compareSlugs.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="hidden items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              Sign In
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href === "/compare" ? compareHref : link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="mt-2 border-t border-slate-100 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setAuthOpen(true);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <User className="h-4 w-4" />
                  Sign In / Save Alerts
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
