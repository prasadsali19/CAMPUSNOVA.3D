-- =============================================================================
-- FindIt Campus — Supabase PostgreSQL & Storage Schema
-- Dr. D. Y. Patil College of Engineering, Pune (Varale Campus)
-- =============================================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- 1. Campus Issues Table
create table if not exists public.campus_issues (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in (
    'Infrastructure',
    'Electrical',
    'Cleanliness',
    'Water Leakage',
    'Safety',
    'Damaged Furniture',
    'Parking',
    'Other'
  )),
  description text not null,
  severity text not null check (severity in ('Low', 'Medium', 'High', 'Critical')),
  status text not null default 'Pending' check (status in (
    'Pending',
    'Under Review',
    'In Progress',
    'Resolved'
  )),
  location_name text not null,
  building_id text,
  coord_x double precision not null,
  coord_y double precision not null default 0,
  coord_z double precision not null,
  image_url text,
  reporter_name text default 'Student Reporter',
  reporter_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for fast dashboard & heatmap queries
create index if not exists idx_campus_issues_status on public.campus_issues(status);
create index if not exists idx_campus_issues_severity on public.campus_issues(severity);
create index if not exists idx_campus_issues_location on public.campus_issues(location_name);
create index if not exists idx_campus_issues_created_at on public.campus_issues(created_at desc);

-- Auto-update updated_at timestamp
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_campus_issues_updated_at on public.campus_issues;
create trigger trg_campus_issues_updated_at
before update on public.campus_issues
for each row execute function public.set_updated_at();

-- 2. Row Level Security (RLS)
alter table public.campus_issues enable row level security;

-- Public read access for campus exploration & heatmap
create policy "Public can read campus issues"
  on public.campus_issues for select
  using (true);

-- Anyone (or authenticated students) can submit a new issue
create policy "Anyone can insert campus issues"
  on public.campus_issues for insert
  with check (true);

-- Authenticated admins (or demo policy) can update/delete issues
create policy "Admins can update campus issues"
  on public.campus_issues for update
  using (true);

create policy "Admins can delete campus issues"
  on public.campus_issues for delete
  using (true);

-- 3. Storage Bucket for Issue Evidence Photos
insert into storage.buckets (id, name, public)
values ('issue-images', 'issue-images', true)
on conflict (id) do nothing;

create policy "Public read access for issue images"
  on storage.objects for select
  using (bucket_id = 'issue-images');

create policy "Anyone can upload issue images"
  on storage.objects for insert
  with check (bucket_id = 'issue-images');
