export type ArticleCategory = "Buying Guide" | "Comparison" | "News" | "Review" | "Tips";
export type ArticleStatus = "draft" | "published";

export interface AdminUserProfile {
  userId: string;
  email: string;
  fullName: string;
  role: "admin" | "super_admin";
}

export interface AdminSmartphoneRecord {
  id: string;
  slug: string;
  brandSlug: string;
  name: string;
  tagline: string;
  priceInr: number;
  mrpInr: number;
  launchDate: string;
  status: "available" | "new" | "upcoming";
  isTrending: boolean;
  isFeatured: boolean;
  isSponsored: boolean;
  featuredOrder: number;
  sponsorLabel: string | null;
  sponsorNotes: string | null;
  imageUrl: string | null;
  galleryImages: string[];
  videoUrl: string | null;
  rating: number;
  reviewCount: number;
  bestFor: string[];
  cameraStyle: string;
  highlights: Record<string, string | number>;
  scores: Record<string, number>;
  specs: Record<string, Record<string, string>>;
  pros: string[];
  cons: string[];
  updatedAt?: string;
}

export interface AdminBrandRecord {
  id?: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  headquarters: string;
  accentColor: string;
  isPopular: boolean;
  displayOrder: number;
}

export interface AdminArticleRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: ArticleCategory;
  coverImageUrl: string | null;
  authorName: string;
  status: ArticleStatus;
  isFeatured: boolean;
  publishedAt: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminOverviewStats {
  totalSmartphones: number;
  totalBrands: number;
  latestLaunchesCount: number;
  featuredCount: number;
  sponsoredCount: number;
  articlesCount: number;
  publishedArticlesCount: number;
}
