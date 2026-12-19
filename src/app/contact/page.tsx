import type { Metadata } from "next";
import { Clock, Mail, MapPin, Megaphone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact SmartCompare India for spec corrections, partnership inquiries, sponsorships, or general feedback.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Get in Touch</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Contact SmartCompare India
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Spotted a price update, want to request a phone comparison, or interested in advertising
          with us? Drop a note below.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 sm:p-8">
          <ContactForm />
        </div>

        <aside className="space-y-4 lg:col-span-5">
          {[
            {
              icon: Mail,
              title: "Editorial & Support",
              detail: "hello@smartcompare.in",
              sub: "For spec corrections, feedback & general queries.",
            },
            {
              icon: Megaphone,
              title: "Advertising & Partnerships",
              detail: "partners@smartcompare.in",
              sub: "For sponsored listings, display banners & brand campaigns.",
            },
            {
              icon: MapPin,
              title: "Office Location",
              detail: "Indiranagar, Bengaluru, Karnataka 560038, India",
              sub: "Serving smartphone shoppers across every Indian state.",
            },
            {
              icon: Clock,
              title: "Response Window",
              detail: "Mon – Fri, 10:00 AM – 6:30 PM IST",
              sub: "We aim to reply within 24–48 business hours.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
                <p className="mt-0.5 text-sm font-semibold text-blue-700">{item.detail}</p>
                <p className="mt-1 text-xs text-slate-500">{item.sub}</p>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
