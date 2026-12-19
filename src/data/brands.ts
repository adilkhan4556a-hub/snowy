import type { Brand } from "@/types/smartphone";

export const BRANDS: Brand[] = [
  {
    slug: "vivo",
    name: "Vivo",
    tagline: "ZEISS portrait mastery, marathon batteries, and flagship X, V, T, Y, S & Fold series.",
    description:
      "Complete Vivo 2026 India & Dubai lineup across X, V, T, Y, S, and X Fold series with full specs, INR pricing, and live AED (Dubai Dirham) conversion.",
    headquarters: "Dongguan, China",
    accentColor: "#2563eb",
    isPopular: true,
    displayOrder: 1,
  },
  {
    slug: "huawei",
    name: "Huawei",
    tagline: "Mate foldables, Pura XMAGE camera flagships, and nova style series.",
    description:
      "Official Huawei UAE lineup featuring Mate 80 Pro, Mate X7, Mate XT Ultimate Design, Pura 90s/80 series, and nova 16s/15/14/Y73 models with UAE AED starting prices converted live to INR.",
    headquarters: "Shenzhen, China",
    accentColor: "#dc2626",
    isPopular: true,
    displayOrder: 2,
  },
];
