import type { PriceBracket } from "@/types/smartphone";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(amount);
}

export function formatShortINR(amount: number): string {
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (amount >= 1000) {
    const k = amount / 1000;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `₹${amount}`;
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (mrp <= price || mrp <= 0) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function formatLaunchDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatLaunchMonth(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

export function getScoreLabel(score: number): string {
  if (score >= 9.0) return "Outstanding";
  if (score >= 8.5) return "Excellent";
  if (score >= 8.0) return "Very Good";
  if (score >= 7.5) return "Good";
  return "Decent";
}

export const PRICE_BRACKETS: PriceBracket[] = [
  {
    slug: "under-10000",
    label: "Under ₹10,000",
    shortLabel: "Under ₹10K",
    min: 0,
    max: 10000,
    description: "Reliable everyday 5G & 4G smartphones for students, calling, and social apps.",
  },
  {
    slug: "under-15000",
    label: "Under ₹15,000",
    shortLabel: "Under ₹15K",
    min: 10001,
    max: 15000,
    description: "High-value budget 5G phones with smooth displays and all-day 5000mAh+ batteries.",
  },
  {
    slug: "under-20000",
    label: "Under ₹20,000",
    shortLabel: "Under ₹20K",
    min: 15001,
    max: 20000,
    description: "India's most popular segment featuring AMOLED screens, OIS cameras, and fast charging.",
  },
  {
    slug: "under-30000",
    label: "Under ₹30,000",
    shortLabel: "Under ₹30K",
    min: 20001,
    max: 30000,
    description: "Upper mid-range performers tailored for gaming, photography, and clean software.",
  },
  {
    slug: "under-50000",
    label: "Under ₹50,000",
    shortLabel: "Under ₹50K",
    min: 30001,
    max: 50000,
    description: "Flagship killers delivering pro-grade chips, telephoto optics, and IP68 durability.",
  },
  {
    slug: "above-50000",
    label: "Above ₹50,000",
    shortLabel: "Flagships",
    min: 50001,
    max: 500000,
    description: "No-compromise flagship smartphones with top silicon, titanium builds, and elite cameras.",
  },
];
