import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Authorized administrator sign-in for SmartCompare India.",
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
