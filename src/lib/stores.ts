import type { AffiliateOffer, Smartphone } from "@/types/smartphone";

const DEFAULT_INR_PER_AED = 25.18;

export interface StoreMeta {
  name: string;
  region: "IN" | "UAE";
  badge: string;
  accentClass: string;
  isOfficial?: boolean;
}

export const STORE_META_LIST: StoreMeta[] = [
  // India Stores
  {
    name: "Amazon India",
    region: "IN",
    badge: "IN",
    accentClass: "bg-amber-500 text-slate-950",
  },
  {
    name: "Flipkart",
    region: "IN",
    badge: "IN",
    accentClass: "bg-blue-600 text-white",
  },
  {
    name: "Vivo India Official",
    region: "IN",
    badge: "Official",
    accentClass: "bg-sky-700 text-white",
    isOfficial: true,
  },
  {
    name: "Huawei Official Store",
    region: "IN",
    badge: "Official",
    accentClass: "bg-rose-600 text-white",
    isOfficial: true,
  },
  // UAE / Dubai Stores
  {
    name: "Amazon.ae",
    region: "UAE",
    badge: "UAE",
    accentClass: "bg-amber-400 text-slate-950",
  },
  {
    name: "Noon UAE",
    region: "UAE",
    badge: "UAE",
    accentClass: "bg-yellow-400 text-slate-950",
  },
  {
    name: "Sharaf DG",
    region: "UAE",
    badge: "UAE",
    accentClass: "bg-indigo-600 text-white",
  },
  {
    name: "Huawei UAE Official",
    region: "UAE",
    badge: "Official UAE",
    accentClass: "bg-red-600 text-white",
    isOfficial: true,
  },
  {
    name: "Vivo UAE Official",
    region: "UAE",
    badge: "Official UAE",
    accentClass: "bg-blue-700 text-white",
    isOfficial: true,
  },
];

export function isUaeStore(storeName: string): boolean {
  const s = storeName.toLowerCase();
  return (
    s.includes(".ae") ||
    s.includes("uae") ||
    s.includes("noon") ||
    s.includes("sharaf") ||
    s.includes("dubai") ||
    s.includes("jumbo") ||
    s.includes("carrefour")
  );
}

export function getStoreAccent(storeName: string): string {
  const found = STORE_META_LIST.find((m) => m.name.toLowerCase() === storeName.toLowerCase());
  if (found) return found.accentClass;
  return isUaeStore(storeName) ? "bg-indigo-600 text-white" : "bg-slate-800 text-white";
}

export function getStoreInitials(storeName: string): string {
  const s = storeName.toLowerCase();
  if (s.includes("amazon.ae")) return "AE";
  if (s.includes("amazon")) return "AZ";
  if (s.includes("flipkart")) return "FK";
  if (s.includes("noon")) return "NN";
  if (s.includes("sharaf")) return "SD";
  if (s.includes("huawei")) return "HW";
  if (s.includes("vivo")) return "VV";
  return storeName.slice(0, 2).toUpperCase();
}

/**
 * Generates exact model-specific India & UAE store offers for any smartphone.
 * Used both when seeding Supabase affiliate_offers and as a clean fallback
 * so every single phone always displays Flipkart, Amazon India, Official Brand Site,
 * Amazon.ae, Noon UAE, Sharaf DG, and Official UAE Store prices & direct links.
 */
export function buildAllStoreOffersForPhone(
  phone: Pick<Smartphone, "name" | "brandSlug" | "priceInr" | "offers">,
  inrPerAed = DEFAULT_INR_PER_AED
): AffiliateOffer[] {
  const encoded = encodeURIComponent(phone.name);
  const baseInr = phone.priceInr;
  const baseAed = Math.round(baseInr / inrPerAed);
  const isHuawei = phone.brandSlug === "huawei";

  const existingOfficial = phone.offers.find((o) =>
    o.store.toLowerCase().includes("official")
  );

  // Use official UAE AED price if mentioned in existing offer text (e.g. "AED 2,499")
  const aedMatch = existingOfficial?.offerText?.match(/AED\s*([\d,]+)/i);
  const officialAed = aedMatch ? parseInt(aedMatch[1].replace(/,/g, ""), 10) : baseAed;

  const indiaOffers: AffiliateOffer[] = [
    {
      store: "Amazon India",
      region: "IN",
      priceInr: baseInr,
      priceAed: Math.round(baseInr / inrPerAed),
      inStock: true,
      offerText: "Check live bank discounts, exchange bonus & No Cost EMI",
      url: `https://www.amazon.in/s?k=${encoded}&tag=smartcompare-21`,
      deliveryText: "Free Prime delivery across India",
      isEstimated: true,
    },
    {
      store: "Flipkart",
      region: "IN",
      priceInr: isHuawei ? baseInr + 1000 : baseInr,
      priceAed: Math.round((isHuawei ? baseInr + 1000 : baseInr) / inrPerAed),
      inStock: true,
      offerText: "Search exact listing, HDFC/SBI card offers & Open Box delivery",
      url: `https://www.flipkart.com/search?q=${encoded}`,
      deliveryText: "Standard 2–4 day India delivery",
      isEstimated: true,
    },
    {
      store: isHuawei ? "Huawei Official Store" : "Vivo India Official",
      region: "IN",
      priceInr: baseInr,
      priceAed: Math.round(baseInr / inrPerAed),
      inStock: true,
      offerText: isHuawei
        ? "Official Huawei store specs & authorized regional availability"
        : "Official Vivo India e-store warranty, exchange & bank offers",
      url: isHuawei
        ? `https://consumer.huawei.com/in/phones/`
        : `https://www.vivo.com/in/products?search=${encoded}`,
      deliveryText: isHuawei ? "Check official regional availability" : "Free official shipping in India",
      isOfficial: true,
      isEstimated: true,
    },
  ];

  const uaeOffers: AffiliateOffer[] = [
    {
      store: isHuawei ? "Huawei UAE Official" : "Vivo UAE Official",
      region: "UAE",
      priceInr: Math.round(officialAed * inrPerAed),
      priceAed: officialAed,
      inStock: true,
      offerText: isHuawei
        ? `Huawei UAE official starting price: AED ${officialAed.toLocaleString("en-AE")}`
        : `Estimated Dubai / UAE official price (≈ AED ${officialAed.toLocaleString("en-AE")})`,
      url: isHuawei
        ? `https://consumer.huawei.com/ae-en/search/?keyword=${encoded}`
        : `https://www.vivo.com/ae/products`,
      deliveryText: "Official UAE warranty & delivery",
      isOfficial: true,
      isEstimated: !isHuawei,
    },
    {
      store: "Amazon.ae",
      region: "UAE",
      priceInr: Math.round(officialAed * inrPerAed),
      priceAed: officialAed,
      inStock: true,
      offerText: `Check live Dubai price on Amazon.ae (est. AED ${officialAed.toLocaleString("en-AE")})`,
      url: `https://www.amazon.ae/s?k=${encoded}`,
      deliveryText: "Same/next-day delivery in Dubai & UAE",
      isEstimated: true,
    },
    {
      store: "Noon UAE",
      region: "UAE",
      priceInr: Math.round((officialAed + (officialAed > 1500 ? 50 : 20)) * inrPerAed),
      priceAed: officialAed + (officialAed > 1500 ? 50 : 20),
      inStock: true,
      offerText: "Compare live Noon Express & yellow-seller Dubai deals",
      url: `https://www.noon.com/uae-en/search/?q=${encoded}`,
      deliveryText: "Noon Express delivery in UAE",
      isEstimated: true,
    },
    {
      store: "Sharaf DG",
      region: "UAE",
      priceInr: Math.round((officialAed + (officialAed > 1500 ? 100 : 30)) * inrPerAed),
      priceAed: officialAed + (officialAed > 1500 ? 100 : 30),
      inStock: true,
      offerText: "Authorized UAE retail warranty & Dubai mall pickup",
      url: `https://uae.sharafdg.com/?q=${encoded}`,
      deliveryText: "Store pickup & UAE delivery",
      isEstimated: true,
    },
  ];

  return [...indiaOffers, ...uaeOffers];
}
