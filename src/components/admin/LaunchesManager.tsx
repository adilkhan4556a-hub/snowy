"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";

export interface LaunchRow {
  id: string;
  name: string;
  brand_slug: string;
  launch_date: string;
  status: "available" | "new" | "upcoming";
}

export function LaunchesManager({ initialPhones }: { initialPhones: LaunchRow[] }) {
  const [phones, setPhones] = useState<LaunchRow[]>(initialPhones);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function updateLaunch(id: string, launchDate: string, status: LaunchRow["status"]) {
    setBusyId(id);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/smartphones/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ launch_date: launchDate, status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      setPhones((prev) =>
        prev
          .map((p) =>
            p.id === id
              ? { ...p, launch_date: json.smartphone.launch_date, status: json.smartphone.status }
              : p
          )
          .sort((a, b) => new Date(b.launch_date).getTime() - new Date(a.launch_date).getTime())
      );
      setMsg(`Updated launch schedule for ${json.smartphone.name}.`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not update launch date.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Release Calendar</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Manage Latest Launches
        </h1>
        <p className="text-sm text-slate-500">
          Update India launch dates and switch models between Upcoming, Newly Launched, and
          Available.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {msg}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Smartphone</th>
                <th className="px-3 py-3">Launch Date</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-5 py-3 text-right">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {phones.map((phone) => (
                <LaunchRowEditor
                  key={phone.id}
                  phone={phone}
                  busy={busyId === phone.id}
                  onSave={updateLaunch}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function LaunchRowEditor({
  phone,
  busy,
  onSave,
}: {
  phone: LaunchRow;
  busy: boolean;
  onSave: (id: string, date: string, status: LaunchRow["status"]) => void;
}) {
  const [date, setDate] = useState(phone.launch_date);
  const [status, setStatus] = useState<LaunchRow["status"]>(phone.status);

  return (
    <tr className="hover:bg-slate-50/70">
      <td className="px-5 py-3 font-bold text-slate-900">
        {phone.name}
        <span className="ml-2 text-[10px] font-normal uppercase text-slate-400">
          {phone.brand_slug}
        </span>
      </td>
      <td className="px-3 py-3">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
        />
      </td>
      <td className="px-3 py-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as LaunchRow["status"])}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
        >
          <option value="upcoming">Upcoming</option>
          <option value="new">Newly Launched</option>
          <option value="available">Available</option>
        </select>
      </td>
      <td className="px-5 py-3 text-right">
        <button
          type="button"
          disabled={busy}
          onClick={() => onSave(phone.id, date, status)}
          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Check className="h-3 w-3" />
          Update
        </button>
      </td>
    </tr>
  );
}
