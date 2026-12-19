"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRightLeft, Trash2, X } from "lucide-react";
import { useCompare } from "@/context/CompareContext";
import { PhoneVisual } from "@/components/PhoneVisual";
import { formatINR } from "@/lib/format";

export function CompareTray() {
  const pathname = usePathname();
  const { comparePhones, compareSlugs, maxCompare, removePhone, clearAll, toastMessage, dismissToast } =
    useCompare();

  const compareHref = `/compare?phones=${compareSlugs.join(",")}`;
  const showTray = comparePhones.length > 0 && pathname !== "/compare";

  return (
    <>
      {/* Subtle toast feedback positioned cleanly above the compare tray */}
      {toastMessage && (
        <div
          role="status"
          className={`fixed right-4 z-[60] flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl shadow-slate-900/20 sm:right-6 ${
            showTray ? "bottom-32 sm:bottom-24" : "bottom-6"
          }`}
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Persistent comparison bar (hidden on /compare itself) */}
      {showTray && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 shadow-[0_-8px_30px_rgba(15,23,42,0.1)] backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <div className="hidden shrink-0 pr-2 sm:block">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Compare ({comparePhones.length}/{maxCompare})
                </p>
                <p className="text-[11px] text-slate-500">Pick up to {maxCompare} models</p>
              </div>
              {comparePhones.map((phone) => (
                <div
                  key={phone.id}
                  className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-2 pr-2.5"
                >
                  <PhoneVisual
                    name={phone.name}
                    cameraStyle={phone.cameraStyle}
                    color={phone.colors[0]}
                    size="sm"
                    className="h-9 w-8"
                  />
                  <div className="max-w-[115px]">
                    <p className="truncate text-[11px] font-semibold text-slate-900">
                      {phone.name}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500">
                      {formatINR(phone.priceInr)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePhone(phone.slug)}
                    aria-label={`Remove ${phone.name}`}
                    className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2">
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
              <Link
                href={compareHref}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
                Compare Now ({comparePhones.length})
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
