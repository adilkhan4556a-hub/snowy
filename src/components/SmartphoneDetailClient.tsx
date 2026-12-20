"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  BatteryCharging,
  Camera,
  Check,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Plus,
  Shield,
  Smartphone as SmartphoneIcon,
  Star,
  ThumbsDown,
  ThumbsUp,
  Truck,
} from "lucide-react";
import type { Smartphone } from "@/types/smartphone";
import {
  formatINR,
  formatLaunchDate,
  getDiscountPercent,
  getScoreLabel,
} from "@/lib/format";
import { PhoneVisual } from "@/components/PhoneVisual";
import { InlineCurrencyConverter } from "@/components/InlineCurrencyConverter";
import { useCompare } from "@/context/CompareContext";
import { useCurrency } from "@/context/CurrencyContext";
import {
  buildAllStoreOffersForPhone,
  getStoreAccent,
  getStoreInitials,
  isUaeStore,
} from "@/lib/stores";

interface SmartphoneDetailClientProps {
  phone: Smartphone;
  otherPhones: Smartphone[];
}

const SPEC_SECTION_LABELS: Record<keyof Smartphone["specs"], string> = {
  display: "Display",
  performance: "Performance & Software",
  camera: "Camera System",
  battery: "Battery & Charging",
  design: "Design & Build",
  connectivity: "Connectivity & 5G",
  audioAndSecurity: "Audio & Security",
};

const SCORE_ITEMS: { key: Exclude<keyof Smartphone["scores"], "overall">; label: string }[] = [
  { key: "display", label: "Display" },
  { key: "performance", label: "Performance" },
  { key: "camera", label: "Camera" },
  { key: "battery", label: "Battery" },
  { key: "value", label: "Value for Money" },
];

export function SmartphoneDetailClient({ phone, otherPhones }: SmartphoneDetailClientProps) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [storeRegionTab, setStoreRegionTab] = useState<"ALL" | "IN" | "UAE">("ALL");
  const [compareTarget, setCompareTarget] = useState(otherPhones[0]?.slug ?? "");
  const { isSelected, togglePhone } = useCompare();
  const { currency, inrPerAed, toAed, formatAed } = useCurrency();

  const normalizedOffers =
    phone.offers.length >= 4
      ? phone.offers.map((o) => ({
          ...o,
          region: o.region ?? (isUaeStore(o.store) ? "UAE" : "IN"),
          isOfficial: o.isOfficial ?? o.store.toLowerCase().includes("official"),
        }))
      : buildAllStoreOffersForPhone(phone, inrPerAed);

  const indiaOffers = normalizedOffers.filter((o) => o.region === "IN");
  const uaeOffers = normalizedOffers.filter((o) => o.region === "UAE");
  const visibleOffers =
    storeRegionTab === "IN"
      ? indiaOffers
      : storeRegionTab === "UAE"
      ? uaeOffers
      : normalizedOffers;
  const lowestOfferPrice =
    visibleOffers.length > 0
      ? Math.min(...visibleOffers.map((o) => o.priceInr))
      : null;

  const mediaPhotos = Array.from(
    new Set(
      [
        ...(phone.galleryImages ?? []),
        ...(phone.imageUrl ? [phone.imageUrl] : []),
      ].filter((u): u is string => Boolean(u && u.trim()))
    )
  ).slice(0, 5);
  const hasVideo = Boolean(phone.videoUrl && phone.videoUrl.trim());
  const totalMediaItems = mediaPhotos.length + (hasVideo ? 1 : 0);
  const showingVideo = hasVideo && activeMediaIdx === mediaPhotos.length;

  const activeColor = phone.colors[selectedColorIdx] ?? phone.colors[0];
  const activeVariant = phone.variants[selectedVariantIdx] ?? phone.variants[0];
  const discount = getDiscountPercent(activeVariant.priceInr, activeVariant.mrpInr);
  const addedToCompare = isSelected(phone.slug);

  const variantPriceDelta = activeVariant.priceInr - phone.priceInr;

  return (
    <div className="space-y-10">
      {/* Main Hero Overview Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left: Studio visual / uploaded gallery (up to 5 photos + 1 video) + color swatches */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="flex w-full items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-b from-slate-50 via-blue-50/30 to-white px-6 py-8 ring-1 ring-slate-100">
              {showingVideo && phone.videoUrl ? (
                <video
                  src={phone.videoUrl}
                  controls
                  className="max-h-80 w-full rounded-2xl bg-black"
                />
              ) : mediaPhotos.length > 0 ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={mediaPhotos[activeMediaIdx] ?? mediaPhotos[0]}
                  alt={`${phone.name} photo ${activeMediaIdx + 1}`}
                  className="h-72 w-full object-contain sm:h-80"
                />
              ) : (
                <PhoneVisual
                  name={phone.name}
                  cameraStyle={phone.cameraStyle}
                  color={activeColor}
                  size="lg"
                />
              )}
            </div>

            {totalMediaItems > 1 && (
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {mediaPhotos.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setActiveMediaIdx(idx)}
                    aria-label={`Show photo ${idx + 1}`}
                    className={`h-14 w-14 overflow-hidden rounded-xl border bg-white p-1 transition-all ${
                      activeMediaIdx === idx
                        ? "border-blue-600 ring-2 ring-blue-600/20"
                        : "border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Thumb ${idx + 1}`} className="h-full w-full object-contain" />
                  </button>
                ))}
                {hasVideo && (
                  <button
                    type="button"
                    onClick={() => setActiveMediaIdx(mediaPhotos.length)}
                    aria-label="Play product video"
                    className={`flex h-14 w-14 flex-col items-center justify-center rounded-xl border bg-slate-900 text-[9px] font-bold uppercase text-white transition-all ${
                      showingVideo
                        ? "border-blue-600 ring-2 ring-blue-600/30"
                        : "border-slate-700 hover:bg-blue-700"
                    }`}
                  >
                    <span>▶</span>
                    <span>Video</span>
                  </button>
                )}
              </div>
            )}

            {/* Color switcher */}
            <div className="mt-5 flex flex-col items-center gap-2.5">
              <p className="text-xs font-medium text-slate-500">
                Color: <strong className="text-slate-900">{activeColor.name}</strong>
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {phone.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    aria-label={`Select color ${c.name}`}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                      idx === selectedColorIdx
                        ? "border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-600/15"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-slate-300"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Core info, variants, score, actions */}
          <div className="flex flex-col lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/brands/${phone.brandSlug}`}
                className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-700 hover:bg-blue-100"
              >
                {phone.brandName}
              </Link>
              {phone.status === "new" && (
                <span className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  New Launch
                </span>
              )}
              {phone.isSponsored && (
                <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                  Sponsored Listing
                </span>
              )}
              <span className="text-xs text-slate-500">
                Launched {formatLaunchDate(phone.launchDate)}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              {phone.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              {phone.tagline}
            </p>

            {/* Rating & tags */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-sm font-bold text-white">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {phone.rating.toFixed(1)} / 10
              </span>
              <span className="text-sm font-semibold text-blue-700">
                {getScoreLabel(phone.rating)}
              </span>
              <span className="text-xs text-slate-500">
                ({phone.reviewCount} reader ratings)
              </span>
            </div>

            {/* Live INR price + Inline INR ⇄ AED Converter & Dubai Rate Finder */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Best Price ({activeVariant.ramGb}GB /{" "}
                    {activeVariant.storageGb === 1024 ? "1TB" : `${activeVariant.storageGb}GB`})
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                    <span className="text-3xl font-extrabold tracking-tight text-slate-950">
                      {currency === "AED"
                        ? formatAed(toAed(activeVariant.priceInr))
                        : formatINR(activeVariant.priceInr)}
                    </span>
                    {discount > 0 && (
                      <>
                        <span className="text-sm text-slate-400 line-through">
                          {currency === "AED"
                            ? formatAed(toAed(activeVariant.mrpInr))
                            : formatINR(activeVariant.mrpInr)}
                        </span>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          Save {discount}%
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <span className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-extrabold text-blue-700 shadow-sm">
                  {currency === "AED"
                    ? `India: ${formatINR(activeVariant.priceInr)}`
                    : `Dubai ≈ ${formatAed(toAed(activeVariant.priceInr))}`}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Inclusive of taxes. Toggle currency or search real Dubai market prices below.
              </p>

              <InlineCurrencyConverter
                phoneName={phone.name}
                priceInr={activeVariant.priceInr}
              />
            </div>

            {/* Variant selector */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Select RAM &amp; Storage Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {phone.variants.map((variant, idx) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`rounded-xl border px-3.5 py-2 text-left transition-all ${
                      idx === selectedVariantIdx
                        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-600/15"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <span className="block text-xs font-bold text-slate-900">
                      {variant.ramGb}GB +{" "}
                      {variant.storageGb === 1024 ? "1TB" : `${variant.storageGb}GB`}
                    </span>
                    <span className="block text-[11px] font-medium text-blue-700">
                      {formatINR(variant.priceInr)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick key specs tiles */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { icon: SmartphoneIcon, label: "Display", value: phone.highlights.display },
                { icon: Cpu, label: "Processor", value: phone.highlights.processor },
                { icon: Camera, label: "Rear Camera", value: phone.highlights.rearCamera },
                { icon: BatteryCharging, label: "Battery", value: phone.highlights.battery },
                { icon: Shield, label: "Durability", value: phone.highlights.ipRating },
                { icon: CheckCircle2, label: "Software", value: phone.highlights.os },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200/80 bg-white p-3"
                >
                  <item.icon className="h-4 w-4 text-blue-600" />
                  <p className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-slate-900">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => togglePhone(phone.slug)}
                className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-all ${
                  addedToCompare
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-300 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50"
                }`}
              >
                {addedToCompare ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {addedToCompare ? "Added to Compare" : "Add to Compare"}
              </button>

              {otherPhones.length > 0 && (
                <div className="flex flex-1 min-w-[240px] items-center gap-2">
                  <select
                    aria-label="Compare with another smartphone"
                    value={compareTarget}
                    onChange={(e) => setCompareTarget(e.target.value)}
                    className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    {otherPhones.map((p) => (
                      <option key={p.id} value={p.slug}>
                        vs {p.name}
                      </option>
                    ))}
                  </select>
                  <Link
                    href={`/compare?phones=${phone.slug},${compareTarget}`}
                    className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    <ArrowRightLeft className="h-4 w-4" />
                    Compare
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Where to Buy — India (Flipkart, Amazon, Official) & UAE (Amazon.ae, Noon, Sharaf DG, Official UAE) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Where to Buy — India &amp; UAE Prices
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Compare prices on Amazon India, Flipkart, official brand website, and UAE/Dubai
              stores (Amazon.ae, Noon UAE, Sharaf DG, Official UAE).
            </p>
          </div>
          <Link
            href="/affiliate-disclosure"
            className="shrink-0 text-xs font-semibold text-blue-600 hover:underline"
          >
            Affiliate Disclosure
          </Link>
        </div>

        {/* Region Filter Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { key: "ALL" as const, label: `All Stores (${normalizedOffers.length})` },
            { key: "IN" as const, label: `India • INR (${indiaOffers.length})` },
            { key: "UAE" as const, label: `UAE / Dubai • AED (${uaeOffers.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStoreRegionTab(tab.key)}
              className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-all ${
                storeRegionTab === tab.key
                  ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-3">
          {visibleOffers.map((offer) => {
            const isUae = offer.region === "UAE";
            const storePriceInr = offer.priceInr + variantPriceDelta;
            const storePriceAed = offer.priceAed
              ? offer.priceAed + Math.round(variantPriceDelta / inrPerAed)
              : toAed(storePriceInr);
            const isLowest =
              lowestOfferPrice !== null && offer.priceInr === lowestOfferPrice && visibleOffers.length > 1;

            return (
              <div
                key={`${offer.store}-${offer.region}`}
                className={`flex flex-col gap-4 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                  isLowest
                    ? "border-emerald-300 bg-emerald-50/30"
                    : "border-slate-200 hover:border-blue-200 hover:bg-blue-50/25"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold shadow-sm ${getStoreAccent(
                      offer.store
                    )}`}
                  >
                    {getStoreInitials(offer.store)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900">{offer.store}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          isUae
                            ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                            : "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                        }`}
                      >
                        {isUae ? "UAE • AED" : "India • INR"}
                      </span>
                      {offer.isOfficial && (
                        <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                          Official
                        </span>
                      )}
                      {isLowest && (
                        <span className="rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                          Lowest
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{offer.offerText}</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Truck className="h-3.5 w-3.5" />
                      {offer.deliveryText}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-right">
                    <p className="text-xl font-extrabold text-slate-900">
                      {isUae || currency === "AED"
                        ? formatAed(storePriceAed)
                        : formatINR(storePriceInr)}
                    </p>
                    <p className="text-[11px] font-semibold text-blue-700">
                      {isUae || currency === "AED"
                        ? `≈ ${formatINR(storePriceInr)}`
                        : `≈ ${formatAed(storePriceAed)}`}
                    </p>
                  </div>
                  <a
                    href={offer.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-colors ${
                      isUae
                        ? "bg-indigo-600 hover:bg-indigo-700"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {isUae ? "Check UAE" : "Check Price"}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          Note: Retailer prices shown above are reference/indicative starting prices. Click
          &ldquo;Check Price&rdquo; or &ldquo;Check UAE&rdquo; to view the live checkout price,
          bank discounts, and stock status on each official website.
        </p>
      </section>

      {/* Score Breakdown + Pros & Cons */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 sm:p-8">
          <h2 className="text-xl font-extrabold text-slate-900">SmartCompare Score</h2>
          <p className="mt-1 text-xs text-slate-500">
            Independent evaluation normalized against current Indian market rivals.
          </p>

          <div className="mt-5 flex items-center gap-4 rounded-2xl bg-slate-900 p-4 text-white">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-extrabold">
              {phone.scores.overall.toFixed(1)}
            </div>
            <div>
              <p className="text-sm font-bold">{getScoreLabel(phone.scores.overall)}</p>
              <p className="text-xs text-slate-300">
                Overall score out of 10 based on hardware, software, camera &amp; INR value.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3.5">
            {SCORE_ITEMS.map((item) => {
              const value = phone.scores[item.key];
              return (
                <div key={item.key}>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="text-slate-900">{value.toFixed(1)} / 10</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-500 transition-all duration-500"
                      style={{ width: `${(value / 10) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 sm:p-8">
          <h2 className="text-xl font-extrabold text-slate-900">Pros &amp; Cons</h2>
          <p className="mt-1 text-xs text-slate-500">
            Quick verdict to help you decide if the {phone.name} fits your usage.
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <ThumbsUp className="h-4 w-4" />
                What we like
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-emerald-950/90">
                {phone.pros.map((pro) => (
                  <li key={pro} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-rose-800">
                <ThumbsDown className="h-4 w-4" />
                Could be better
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-rose-950/90">
                {phone.cons.map((con) => (
                  <li key={con} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {phone.bestFor.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Full Specifications Matrix */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-5 sm:px-8">
          <h2 className="text-xl font-extrabold text-slate-900">
            Full Specifications — {phone.name}
          </h2>
        </div>

        <div className="divide-y divide-slate-200">
          {(Object.keys(SPEC_SECTION_LABELS) as (keyof Smartphone["specs"])[]).map((sectionKey) => {
            const entries = Object.entries(phone.specs[sectionKey] ?? {});
            if (entries.length === 0) return null;
            return (
              <div key={sectionKey} className="grid gap-4 px-6 py-6 sm:grid-cols-12 sm:px-8">
                <h3 className="text-sm font-bold uppercase tracking-wider text-blue-700 sm:col-span-3">
                  {SPEC_SECTION_LABELS[sectionKey]}
                </h3>
                <dl className="divide-y divide-slate-100 sm:col-span-9">
                  {entries.map(([key, val]) => (
                    <div
                      key={key}
                      className="grid gap-1 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-4"
                    >
                      <dt className="text-xs font-semibold text-slate-500 sm:col-span-4">
                        {key}
                      </dt>
                      <dd className="text-sm font-medium text-slate-900 sm:col-span-8">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
