# SmartCompare India

A modern, scalable smartphone comparison and price-discovery platform built for Indian buyers with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Supabase**, and **Lucide icons**.

## Key Features

- **12+ Complete Pages**: Homepage, All Smartphones catalog, Brands directory & Brand listing pages, Smartphone details page (with live variant & colorway selectors + store offers), Side-by-side Compare tool (up to 4 phones with automatic category winners), Latest Launches calendar, Best Phones by Budget (INR brackets), About Us, Contact Us, Privacy Policy, Terms & Conditions, and Affiliate Disclosure.
- **Interactive Discovery**: Large live smartphone search bar with instant dropdown results, multi-facet filtering (brand, INR price bracket, RAM, battery, keyword), sorting, grid/list toggle, and persistent floating Compare Tray (`localStorage`).
- **India-Ready Monetization**: INR (`₹`) formatting via `en-IN` locale, affiliate store cards (Amazon India, Flipkart, Official Stores, Croma), sponsored listing badges, and clean ad-ready slots with transparent disclosures.
- **Supabase Ready**: Pre-configured browser/server clients (`@supabase/ssr`), Auth modal for saving comparisons and price alerts, contact form DB persistence, and a complete PostgreSQL schema with Row Level Security in `supabase/schema.sql`. Works out of the box with the built-in typed catalog before env vars are added.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

## Connecting Supabase (Optional for Public Site, Required for Admin Dashboard)

1. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and anon key.
2. Run `supabase/schema.sql` in the Supabase SQL Editor to create core tables, indexes, and RLS policies.
3. Run `supabase/schema_admin.sql` in the Supabase SQL Editor to create:
   - `public.admin_users` & `public.is_admin()` helper
   - `public.articles` & `public.admin_audit_logs`
   - Admin-only write RLS policies on catalog tables
   - `smartphone-images` Storage bucket with admin-only upload/delete policies
4. **Disable public signup** in Supabase Dashboard → Authentication → Providers → Email (or keep admin access restricted to `public.admin_users`).
5. Create your admin user in Supabase Dashboard → Authentication → Users, copy their UUID, and run:
   ```sql
   insert into public.admin_users (user_id, email, full_name, role)
   values ('<AUTH_USER_UUID>', 'admin@smartcompare.in', 'Site Admin', 'super_admin');
   ```
6. Visit [http://localhost:3000/admin/login](http://localhost:3000/admin/login) to sign in.

## Admin Dashboard Security

- Fail-closed middleware (`src/middleware.ts`) protects `/admin/*` and `/api/admin/*`.
- Every protected admin Server Component (`requireAdminPage`) and API Route (`requireAdminApi`) verifies the live user via `supabase.auth.getUser()` and checks active admin role in `public.admin_users`.
- No public admin registration endpoint exists; non-admin logins are immediately signed out with `403`.
- `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only (`src/lib/supabase/service.ts`) and never exposed to frontend code.
