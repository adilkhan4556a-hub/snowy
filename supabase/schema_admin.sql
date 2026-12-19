-- SmartCompare India - Admin Dashboard Schema, RLS & Storage Policies
-- Run AFTER supabase/schema.sql in the Supabase SQL Editor.

-- 1. Authorized administrators table (NO public signup / NO public insert!)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default 'Administrator',
  role text not null check (role in ('admin', 'super_admin')) default 'admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function: returns true only if the current authenticated user is an active admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and is_active = true
      and role in ('admin', 'super_admin')
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Admin users can only read their own record (no public listing or self-promotion)
drop policy if exists "Admins can read own admin record" on public.admin_users;
create policy "Admins can read own admin record"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 2. Extend smartphones table with admin-managed fields if not already present
alter table public.smartphones
  add column if not exists image_url text,
  add column if not exists sponsor_label text,
  add column if not exists sponsor_notes text,
  add column if not exists featured_order int not null default 0;

-- 3. Articles & Blog Posts table
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null check (category in ('Buying Guide', 'Comparison', 'News', 'Review', 'Tips')) default 'Buying Guide',
  cover_image_url text,
  author_name text not null default 'SmartCompare Editorial',
  status text not null check (status in ('draft', 'published')) default 'draft',
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_articles_status_published on public.articles(status, published_at desc);
create index if not exists idx_articles_category on public.articles(category);

alter table public.articles enable row level security;

-- Public can only read published articles
drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles"
  on public.articles
  for select
  using (status = 'published' or public.is_admin());

drop policy if exists "Admins manage articles" on public.articles;
create policy "Admins manage articles"
  on public.articles
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Admin-only write policies on catalog tables
drop policy if exists "Admins manage brands" on public.brands;
create policy "Admins manage brands"
  on public.brands
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins manage smartphones" on public.smartphones;
create policy "Admins manage smartphones"
  on public.smartphones
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins manage smartphone variants" on public.smartphone_variants;
create policy "Admins manage smartphone variants"
  on public.smartphone_variants
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins manage affiliate offers" on public.affiliate_offers;
create policy "Admins manage affiliate offers"
  on public.affiliate_offers
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins read contact messages" on public.contact_messages;
create policy "Admins read contact messages"
  on public.contact_messages
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins read newsletter subscribers" on public.newsletter_subscribers;
create policy "Admins read newsletter subscribers"
  on public.newsletter_subscribers
  for select
  to authenticated
  using (public.is_admin());

-- 5. Audit log table for administrative actions
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_email text,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_logs enable row level security;

drop policy if exists "Admins read audit logs" on public.admin_audit_logs;
create policy "Admins read audit logs"
  on public.admin_audit_logs
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins insert audit logs" on public.admin_audit_logs;
create policy "Admins insert audit logs"
  on public.admin_audit_logs
  for insert
  to authenticated
  with check (public.is_admin());

-- 6. Public Storage bucket for smartphone & article images (Admin-only uploads/deletes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'smartphone-images',
  'smartphone-images',
  true,
  5242880, -- 5MB max per image
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

drop policy if exists "Public can view smartphone images" on storage.objects;
create policy "Public can view smartphone images"
  on storage.objects
  for select
  using (bucket_id = 'smartphone-images');

drop policy if exists "Admins can upload smartphone images" on storage.objects;
create policy "Admins can upload smartphone images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'smartphone-images' and public.is_admin());

drop policy if exists "Admins can update smartphone images" on storage.objects;
create policy "Admins can update smartphone images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'smartphone-images' and public.is_admin())
  with check (bucket_id = 'smartphone-images' and public.is_admin());

drop policy if exists "Admins can delete smartphone images" on storage.objects;
create policy "Admins can delete smartphone images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'smartphone-images' and public.is_admin());

-- =============================================================================
-- MANUAL ADMIN PROVISIONING (Disable public signups in Supabase Auth Settings!)
-- Step 1: Create the user in Supabase Dashboard -> Authentication -> Users
-- Step 2: Copy their UUID and run:
--   insert into public.admin_users (user_id, email, full_name, role)
--   values ('<AUTH_USER_UUID>', 'admin@smartcompare.in', 'Site Admin', 'super_admin');
-- =============================================================================
