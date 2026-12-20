"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  BatteryCharging,
  Camera,
  Check,
  Cpu,
  ExternalLink,
  Plus,
  Smartphone as SmartphoneIcon,
  Star,
} from "lucide-react";
import type { Smartphone } from "@/types/smartphone";
import { formatINR, formatLaunchDate, getDiscountPercent } from "@/lib/format";
import { PhoneVisual } from "@/components/PhoneVisual";
import { useCompare } from "@/context/CompareContext";
import { useCurrency } from "@/context/CurrencyContext";

interface PhoneCardProps {
  phone: Smartphone;
  showLaunchDate?: boolean;
  compact?: boolean;
}

export function PhoneCard({ phone, showLaunchDate = false, compact = false }: PhoneCardProps) {
  const { isSelected, togglePhone } = useCompare();
  const { currency, toggleCurrency, toAed, formatAed } = useCurrency();
  const selected = isSelected(phone.slug);
  const discount = getDiscountPercent(phone.priceInr, phone.mrpInr);
  const aedPrice = toAed(phone.priceInr);
  const aedMrp = toAed(phone.mrpInr);
  const dubaiSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(
    `${phone.name} price dubai uae`
  )}&gl=ae`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/7">
      {/* Studio visual container */}
      <div className="relative flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 via-slate-50/60 to-white px-4 pb-3 pt-5">
        {/* Top badges */}
        <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {phone.isSponsored && (
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 ring-1 ring-amber-200">
                Sponsored
              </span>
            )}
            {phone.status === "new" && (
              <span className="rounded-md bg-blue-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                New
              </span>
            )}
            {phone.status === "upcoming" && (
              <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                Upcoming
              </span>
            )}
            {phone.status === "available" && phone.isTrending && (
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700 ring-1 ring-blue-100">
                Trending
              </span>
            )}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-900 shadow-sm ring-1 ring-slate-200/80">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {phone.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/smartphones/${phone.slug}`}
          className="mt-2 block transition-transform duration-300 group-hover:scale-[1.04]"
          aria-label={`View ${phone.name} details`}
        >
          {phone.imageUrl || (phone.galleryImages && phone.galleryImages[0]) ? (
            <div className="flex h-44 w-40 items-center justify-center overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={phone.galleryImages?.[0] || phone.imageUrl || ""}
                alt={phone.name}
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <PhoneVisual
              name={phone.name}
              cameraStyle={phone.cameraStyle}
              color={phone.colors[0]}
              size={compact ? "md" : "md"}
            />
          )}
        </Link>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-1">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <Link
            href={`/brands/${phone.brandSlug}`}
            className="font-semibold uppercase tracking-wider text-blue-600 hover:underline"
          >
            {phone.brandName}
          </Link>
          <span>{showLaunchDate ? formatLaunchDate(phone.launchDate) : phone.highlights.network}</span>
        </div>

        <Link href={`/smartphones/${phone.slug}`} className="mt-1.5">
          <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-blue-700">
            {phone.name}
          </h3>
        </Link>

        {/* Price row + Inline INR ⇄ AED toggle + Dubai Rate Search */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              {currency === "AED" ? formatAed(aedPrice) : formatINR(phone.priceInr)}
            </span>
            {discount > 0 && (
              <>
                <span className="text-xs text-slate-400 line-through">
                  {currency === "AED" ? formatAed(aedMrp) : formatINR(phone.mrpInr)}
                </span>
                <span className="text-[11px] font-semibold text-emerald-600">{discount}% off</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={toggleCurrency}
            title="Convert price between INR and Dubai AED"
            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 transition-colors hover:bg-blue-100"
          >
            <ArrowLeftRight className="h-2.5 w-2.5" />
            {currency === "AED" ? formatINR(phone.priceInr) : formatAed(aedPrice)}
          </button>
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 text-[10px]">
          <Link
            href={`/smartphones/${phone.slug}`}
            className="font-semibold text-blue-600 hover:underline"
          >
            Amazon • Flipkart • UAE ({Math.max(phone.offers?.length || 0, 7)})
          </Link>
          <a
            href={dubaiSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-slate-500 hover:text-blue-600"
          >
            Dubai
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        </div>

        {/* Key specs grid */}
        {!compact && (
          <ul className="mt-3.5 grid grid-cols-2 gap-x-2 gap-y-2 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
            <li className="flex items-center gap-1.5 truncate">
              <Cpu className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">
                {phone.highlights?.ramGb ?? 8}GB / {phone.highlights?.storageGb ?? 128}GB
              </span>
            </li>
            <li className="flex items-center gap-1.5 truncate">
              <SmartphoneIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">
                {phone.highlights?.screenSizeInches
                  ? `${phone.highlights.screenSizeInches}" ${phone.highlights.refreshRateHz ?? 120}Hz`
                  : phone.highlights?.display || "AMOLED 120Hz"}
              </span>
            </li>
            <li className="flex items-center gap-1.5 truncate">
              <Camera className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">
                {phone.highlights?.mainCameraMp
                  ? `${phone.highlights.mainCameraMp}MP Main`
                  : phone.highlights?.rearCamera || "50MP Main"}
              </span>
            </li>
            <li className="flex items-center gap-1.5 truncate">
              <BatteryCharging className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">
                {typeof phone.highlights?.batteryMah === "number"
                  ? `${phone.highlights.batteryMah.toLocaleString("en-IN")} mAh`
                  : phone.highlights?.battery || "5,000 mAh"}
              </span>
            </li>
          </ul>
        )}

        {/* Action buttons */}
        <div className="mt-auto flex items-center gap-2 pt-4">
          <button
            type="button"
            onClick={() => togglePhone(phone.slug)}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
              selected
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50 hover:text-blue-700"
            }`}
          >
            {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {selected ? "Added" : "Compare"}
          </button>
          <Link
            href={`/smartphones/${phone.slug}`}
            className="inline-flex flex-1 items-center justify-center rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
          >
            View Specs
          </Link>
        </div>
      </div>
    </article>
  );
}
