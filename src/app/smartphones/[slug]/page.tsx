import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import {
  getAllSmartphones,
  getSimilarSmartphones,
  getSmartphoneBySlug,
} from "@/lib/supabase/queries";
import { formatINR } from "@/lib/format";
import { SmartphoneDetailClient } from "@/components/SmartphoneDetailClient";
import { PhoneCard } from "@/components/PhoneCard";
import { AdSlot } from "@/components/AdSlot";

export const revalidate = 60;

export async function generateStaticParams() {
  const phones = await getAllSmartphones();
  return phones.map((phone) => ({ slug: phone.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const phone = await getSmartphoneBySlug(slug);
  if (!phone) return { title: "Smartphone Not Found" };
  return {
    title: `${phone.name} Price in India (${formatINR(phone.priceInr)}) — Full Specs & Review`,
    description: `${phone.name}: ${phone.tagline} Compare specs, variants, pros, cons, and best offers in India.`,
  };
}

export default async function SmartphoneDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [phone, allPhones] = await Promise.all([
    getSmartphoneBySlug(slug),
    getAllSmartphones(),
  ]);

  if (!phone) {
    notFound();
  }

  const similarPhones = await getSimilarSmartphones(phone, 4);
  const otherPhones = allPhones.filter((p) => p.slug !== phone.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/smartphones" className="hover:text-blue-600">
          Smartphones
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/brands/${phone.brandSlug}`} className="hover:text-blue-600">
          {phone.brandName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-900">{phone.name}</span>
      </nav>

      <SmartphoneDetailClient phone={phone} otherPhones={otherPhones} />

      <div className="mt-10">
        <AdSlot label="Advertisement Slot • Contextual comparison / accessory banner" />
      </div>

      {/* Similar phones */}
      <section className="mt-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Similar Smartphones in This Price Range
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Close alternatives you should consider before buying.
            </p>
          </div>
          <Link href="/smartphones" className="text-sm font-semibold text-blue-600 hover:underline">
            View all
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {similarPhones.map((alt) => (
            <PhoneCard key={alt.id} phone={alt} />
          ))}
        </div>
      </section>
    </div>
  );
}
