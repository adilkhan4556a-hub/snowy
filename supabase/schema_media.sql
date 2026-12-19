-- SmartCompare India - Smartphone Media Gallery (5 Photos + 1 Video)
-- Run after schema_admin.sql

alter table public.smartphones
  add column if not exists gallery_images text[] not null default '{}',
  add column if not exists video_url text;

-- Allow both images (JPG/PNG/WebP/AVIF) and 1 product video (MP4/WebM/MOV) up to 50MB
update storage.buckets
set
  file_size_limit = 52428800,
  allowed_mime_types = array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ]
where id = 'smartphone-images';
