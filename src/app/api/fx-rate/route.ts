import { NextResponse } from "next/server";

const FALLBACK_INR_PER_AED = 22.9;

export const revalidate = 21600; // Cache 6 hours

export async function GET() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/AED", {
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        rates?: { INR?: number };
        time_last_update_utc?: string;
      };
      const inrRate = json?.rates?.INR;
      if (typeof inrRate === "number" && Number.isFinite(inrRate) && inrRate > 5 && inrRate < 100) {
        return NextResponse.json({
          inrPerAed: Math.round(inrRate * 100) / 100,
          source: "live",
          updatedAt: json.time_last_update_utc ?? new Date().toISOString(),
        });
      }
    }
  } catch {
    // Fallback cleanly to reference rate
  }

  return NextResponse.json({
    inrPerAed: FALLBACK_INR_PER_AED,
    source: "fallback",
    updatedAt: new Date().toISOString(),
  });
}
