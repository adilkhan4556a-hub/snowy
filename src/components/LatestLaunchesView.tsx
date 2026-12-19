"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import type { Smartphone } from "@/types/smartphone";
import { formatLaunchMonth } from "@/lib/format";
import { PhoneCard } from "@/components/PhoneCard";

interface LatestLaunchesViewProps {
  phones: Smartphone[];
}

export function LatestLaunchesView({ phones }: LatestLaunchesViewProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | "new" | "upcoming" | "available">("all");

  const groupedByMonth = useMemo(() => {
    const filtered = phones.filter((p) =>
      statusFilter === "all" ? true : p.status === statusFilter
    );

    const groups = new Map<string, Smartphone[]>();
    for (const phone of filtered) {
      const monthLabel = formatLaunchMonth(phone.launchDate);
      const existing = groups.get(monthLabel) ?? [];
      existing.push(phone);
      groups.set(monthLabel, existing);
    }

    return Array.from(groups.entries());
  }, [phones, statusFilter]);

  return (
    <div>
      {/* Status pills */}
      <div className="mb-8 flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: "All Releases" },
            { key: "new", label: "Newly Launched" },
            { key: "upcoming", label: "Upcoming / Expected" },
            { key: "available", label: "Popular Available" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
              statusFilter === tab.key
                ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Month sections */}
      <div className="space-y-12">
        {groupedByMonth.map(([month, monthPhones]) => (
          <section key={month}>
            <div className="mb-5 flex items-center gap-2 border-b border-slate-200 pb-3">
              <CalendarDays className="h-5 w-5 text-blue-600" />
              <h2 className="text-xl font-extrabold text-slate-900">{month}</h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                {monthPhones.length} {monthPhones.length === 1 ? "launch" : "launches"}
              </span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {monthPhones.map((phone) => (
                <PhoneCard key={phone.id} phone={phone} showLaunchDate />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
