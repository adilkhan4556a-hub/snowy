"use client";

import React, { useState } from "react";
import { Check, Megaphone } from "lucide-react";

export interface SponsoredRow {
  id: string;
  name: string;
  brand_slug: string;
  is_sponsored: boolean;
  sponsor_label: string | null;
  sponsor_notes: string | null;
}

export function SponsoredManager({ initialPhones }: { initialPhones: SponsoredRow[] }) {
  const [phones, setPhones] = useState<SponsoredRow[]>(initialPhones);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function saveSponsor(
    id: string,
    isSponsored: boolean,
    label: string,
    notes: string
  ) {
    setBusyId(id);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/smartphones/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_sponsored: isSponsored,
          sponsor_label: label.trim() || null,
          sponsor_notes: notes.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      setPhones((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...json.smartphone } : p))
      );
      setMsg(`Saved sponsorship settings for ${json.smartphone.name}.`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not save sponsorship.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Monetization</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Manage Sponsored Listings
        </h1>
        <p className="text-sm text-slate-500">
          Keep paid placements transparently disclosed with sponsor labels and internal campaign
          notes.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          {msg}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Smartphone</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Disclosure Label</th>
                <th className="px-3 py-3">Internal Campaign Notes</th>
                <th className="px-5 py-3 text-right">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {phones.map((phone) => (
                <SponsorEditorRow
                  key={phone.id}
                  phone={phone}
                  busy={busyId === phone.id}
                  onSave={saveSponsor}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SponsorEditorRow({
  phone,
  busy,
  onSave,
}: {
  phone: SponsoredRow;
  busy: boolean;
  onSave: (id: string, isSponsored: boolean, label: string, notes: string) => void;
}) {
  const [active, setActive] = useState(Boolean(phone.is_sponsored));
  const [label, setLabel] = useState(phone.sponsor_label ?? "");
  const [notes, setNotes] = useState(phone.sponsor_notes ?? "");

  return (
    <tr className={active ? "bg-amber-50/30" : "hover:bg-slate-50/70"}>
      <td className="px-5 py-3 font-bold text-slate-900">
        {phone.name}
        <span className="ml-1.5 text-[10px] font-normal uppercase text-slate-400">
          {phone.brand_slug}
        </span>
      </td>
      <td className="px-3 py-3">
        <button
          type="button"
          onClick={() => setActive((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold ${
            active
              ? "border-amber-500 bg-amber-100 text-amber-900"
              : "border-slate-200 bg-white text-slate-500"
          }`}
        >
          <Megaphone className="h-3 w-3" />
          {active ? "Sponsored" : "Organic"}
        </button>
      </td>
      <td className="px-3 py-3">
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Sponsored Partner"
          className="w-40 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
        />
      </td>
      <td className="px-3 py-3">
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Campaign notes / end date"
          className="w-56 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
        />
      </td>
      <td className="px-5 py-3 text-right">
        <button
          type="button"
          disabled={busy}
          onClick={() => onSave(phone.id, active, label, notes)}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Check className="h-3 w-3" />
          Save
        </button>
      </td>
    </tr>
  );
}
