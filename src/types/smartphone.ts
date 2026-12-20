export type CameraStyle =
  | "iphone-pro"
  | "samsung-triple"
  | "oneplus-ring"
  | "pixel-bar"
  | "xiaomi-square"
  | "vivo-circle"
  | "nothing-glyph"
  | "moto-minimal"
  | "dual-vertical"
  | "pill-vertical";

export interface Brand {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  headquarters: string;
  accentColor: string;
  isPopular: boolean;
  displayOrder: number;
}

export interface PhoneColor {
  name: string;
  hex: string;
  frameHex: string;
  wallpaperFrom: string;
  wallpaperTo: string;
}

export interface SmartphoneVariant {
  id: string;
  ramGb: number;
  storageGb: number;
  priceInr: number;
  mrpInr: number;
}

export interface AffiliateOffer {
  store: string;
  region?: "IN" | "UAE";
  priceInr: number;
  priceAed?: number;
  inStock: boolean;
  offerText: string;
  url: string;
  deliveryText: string;
  isOfficial?: boolean;
  isEstimated?: boolean;
}

export interface SmartphoneScores {
  overall: number;
  display: number;
  performance: number;
  camera: number;
  battery: number;
  value: number;
}

export interface SmartphoneHighlights {
  display: string;
  processor: string;
  rearCamera: string;
  frontCamera: string;
  battery: string;
  charging: string;
  ramGb: number;
  storageGb: number;
  network: "5G" | "4G";
  os: string;
  weightGrams: number;
  ipRating: string;
  screenSizeInches: number;
  refreshRateHz: number;
  batteryMah: number;
  chargingWatts: number;
  mainCameraMp: number;
}

export interface SmartphoneSpecs {
  display: Record<string, string>;
  performance: Record<string, string>;
  camera: Record<string, string>;
  battery: Record<string, string>;
  design: Record<string, string>;
  connectivity: Record<string, string>;
  audioAndSecurity: Record<string, string>;
}

export interface Smartphone {
  id: string;
  slug: string;
  brandSlug: string;
  brandName: string;
  name: string;
  tagline: string;
  priceInr: number;
  mrpInr: number;
  launchDate: string; // ISO date YYYY-MM-DD
  status: "available" | "new" | "upcoming";
  isTrending: boolean;
  isFeatured: boolean;
  isSponsored?: boolean;
  rating: number;
  reviewCount: number;
  bestFor: string[];
  cameraStyle: CameraStyle;
  imageUrl?: string | null;
  galleryImages?: string[];
  videoUrl?: string | null;
  colors: PhoneColor[];
  variants: SmartphoneVariant[];
  offers: AffiliateOffer[];
  highlights: SmartphoneHighlights;
  scores: SmartphoneScores;
  specs: SmartphoneSpecs;
  pros: string[];
  cons: string[];
}

export interface PriceBracket {
  slug: string;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  description: string;
}
