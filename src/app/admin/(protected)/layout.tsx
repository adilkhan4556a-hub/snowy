import React from "react";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Server-side defense-in-depth: verifies Supabase user AND active admin role
  const admin = await requireAdminPage();

  return <AdminSidebar admin={admin}>{children}</AdminSidebar>;
}
