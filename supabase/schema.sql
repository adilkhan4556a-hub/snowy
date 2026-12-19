-- SmartCompare India - Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor to set up tables, indexes, and RLS policies.

create extension if not exists "pgcrypto";

-- 1. Brands table
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  headquarters text not null default '',
  accent_color text not null default '#2563eb',
  is_popular boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Smartphones table
create table if not exists public.smartphones (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  brand_slug text not null references public.brands(slug) on update cascade,
  name text not null,
  tagline text not null default '',
  price_inr int not null,
  mrp_inr int not null,
  launch_date date not null,
  status text not null check (status in ('available', 'new', 'upcoming')) default 'available',
  is_trending boolean not null default false,
  is_featured boolean not null default false,
  is_sponsored boolean not null default false,
  rating numeric(3,1) not null default 8.0,
  review_count int not null default 0,
  best_for text[] not null default '{}',
  camera_style text not null default 'triple-vertical',
  colors jsonb not null default '[]'::jsonb,
  highlights jsonb not null default '{}'::jsonb,
  scores jsonb not null default '{}'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  pros text[] not null default '{}',
  cons text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_smartphones_brand_slug on public.smartphones(brand_slug);
create index if not exists idx_smartphones_price_inr on public.smartphones(price_inr);
create index if not exists idx_smartphones_launch_date on public.smartphones(launch_date desc);
create index if not exists idx_smartphones_trending on public.smartphones(is_trending) where is_trending = true;

-- 3. Storage & RAM variants
create table if not exists public.smartphone_variants (
  id uuid primary key default gen_random_uuid(),
  smartphone_id uuid not null references public.smartphones(id) on delete cascade,
  ram_gb int not null,
  storage_gb int not null,
  price_inr int not null,
  mrp_inr int not null,
  created_at timestamptz not null default now()
);

-- 4. Affiliate offers (Amazon India, Flipkart, official stores)
create table if not exists public.affiliate_offers (
  id uuid primary key default gen_random_uuid(),
  smartphone_id uuid not null references public.smartphones(id) on delete cascade,
  store_name text not null,
  price_inr int not null,
  in_stock boolean not null default true,
  offer_text text not null default '',
  affiliate_url text not null,
  updated_at timestamptz not null default now()
);

-- 5. User saved comparisons (requires Supabase Auth)
create table if not exists public.saved_comparisons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  phone_slugs text[] not null,
  created_at timestamptz not null default now()
);

-- 6. User wishlists / price drop alerts (requires Supabase Auth)
create table if not exists public.user_wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  smartphone_id uuid not null references public.smartphones(id) on delete cascade,
  target_price_inr int,
  created_at timestamptz not null default now(),
  unique(user_id, smartphone_id)
);

-- 7. Contact form submissions
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- 8. Newsletter subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.brands enable row level security;
alter table public.smartphones enable row level security;
alter table public.smartphone_variants enable row level security;
alter table public.affiliate_offers enable row level security;
alter table public.saved_comparisons enable row level security;
alter table public.user_wishlists enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public read access for catalog tables
create policy "Public can read brands" on public.brands for select using (true);
create policy "Public can read smartphones" on public.smartphones for select using (true);
create policy "Public can read variants" on public.smartphone_variants for select using (true);
create policy "Public can read affiliate offers" on public.affiliate_offers for select using (true);

-- Authenticated user policies for personal tables
create policy "Users manage own comparisons" on public.saved_comparisons
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own wishlists" on public.user_wishlists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Public insert policies for contact & newsletter forms
create policy "Anyone can submit contact message" on public.contact_messages
  for insert with check (true);

create policy "Anyone can subscribe to newsletter" on public.newsletter_subscribers
  for insert with check (true);
