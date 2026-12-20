import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CompareProvider } from "@/context/CompareContext";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { PublicShell } from "@/components/PublicShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SmartCompare India — Compare Smartphones, Specs & INR Prices",
    template: "%s | SmartCompare India",
  },
  description:
    "Compare the latest 5G smartphones in India side by side. Explore specs, camera ratings, battery life, best phones by budget in INR (₹), and top offers from Amazon & Flipkart.",
  keywords: [
    "smartphone comparison India",
    "compare mobiles INR",
    "best phones under 20000",
    "best phones under 30000",
    "latest 5G launches India",
    "SmartCompare India",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col overflow-x-clip bg-[#f6f8fb] text-slate-900 antialiased">
        <CurrencyProvider>
          <CompareProvider>
            <PublicShell>{children}</PublicShell>
          </CompareProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
