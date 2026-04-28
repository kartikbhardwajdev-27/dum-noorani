-- ============================================================
-- DUM NOORANI — TABLE MANAGEMENT SYSTEM
-- Run this entire file once in Supabase SQL Editor
-- ============================================================

create extension if not exists "uuid-ossp";

create table public.tables (
  id uuid primary key default uuid_generate_v4(),
  table_number int not null unique,
  capacity int not null,
  location text not null default 'main',
  status text not null default 'available',
  notes text,
  created_at timestamptz default now()
);

create table public.time_slots (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  start_time time not null,
  end_time time not null,
  days_active text[] not null default array['mon','tue','wed','thu','fri','sat','sun'],
  is_active boolean default true,
  created_at timestamptz default now()
);

create table public.blocked_dates (
  id uuid primary key default uuid_generate_v4(),
  date date not null unique,
  reason text,
  created_at timestamptz default now()
);

create table public.bookings (
  id uuid primary key default uuid_generate_v4(),
  table_id uuid references public.tables(id) on delete set null,
  time_slot_id uuid references public.time_slots(id) on delete set null,
  guest_name text not null,
  guest_phone text not null,
  guest_email text,
  party_size int not null,
  booking_date date not null,
  booking_time time not null,
  end_time time,
  status text not null default 'confirmed',
  special_requests text,
  notes text,
  source text default 'walk_in',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.waitlist (
  id uuid primary key default uuid_generate_v4(),
  guest_name text not null,
  guest_phone text not null,
  party_size int not null,
  booking_date date not null,
  preferred_time time,
  status text default 'waiting',
  notes text,
  created_at timestamptz default now()
);

create table public.license (
  id uuid primary key default uuid_generate_v4(),
  client_name text not null default 'Dum Noorani',
  license_key text not null unique default uuid_generate_v4()::text,
  plan text not null default 'monthly',
  expiry_date date not null,
  grace_period_days int not null default 7,
  is_active boolean not null default true,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text default 'admin',
  created_at timestamptz default now()
);

-- Indexes
create index on public.bookings(booking_date);
create index on public.bookings(table_id);
create index on public.bookings(status);
create index on public.waitlist(booking_date);

-- Row Level Security
alter table public.tables enable row level security;
alter table public.time_slots enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.bookings enable row level security;
alter table public.waitlist enable row level security;
alter table public.license enable row level security;
alter table public.admin_profiles enable row level security;

create policy "Authenticated users only" on public.tables for all using (auth.role() = 'authenticated');
create policy "Authenticated users only" on public.time_slots for all using (auth.role() = 'authenticated');
create policy "Authenticated users only" on public.blocked_dates for all using (auth.role() = 'authenticated');
create policy "Authenticated users only" on public.bookings for all using (auth.role() = 'authenticated');
create policy "Authenticated users only" on public.waitlist for all using (auth.role() = 'authenticated');
create policy "Authenticated users only" on public.license for all using (auth.role() = 'authenticated');
create policy "Authenticated users only" on public.admin_profiles for all using (auth.role() = 'authenticated');

-- Seed data
insert into public.time_slots (name, start_time, end_time, days_active) values
  ('Lunch',      '12:00', '15:00', array['mon','tue','wed','thu','fri','sat','sun']),
  ('Dinner',     '19:00', '23:00', array['mon','tue','wed','thu','fri','sat','sun']),
  ('Late Night', '23:00', '01:00', array['fri','sat']);

insert into public.tables (table_number, capacity, location) values
  (1,2,'main'),(2,2,'main'),(3,4,'main'),(4,4,'main'),(5,4,'main'),
  (6,6,'main'),(7,6,'main'),(8,8,'main'),
  (9,2,'outdoor'),(10,2,'outdoor'),(11,4,'outdoor'),(12,4,'outdoor'),(13,6,'outdoor'),(14,8,'outdoor'),
  (15,4,'private'),(16,6,'private'),(17,8,'private'),(18,12,'private'),
  (19,4,'bar'),(20,6,'bar');

-- !! IMPORTANT: Sets license valid for 30 days from today
insert into public.license (client_name, plan, expiry_date, is_active) values
  ('Dum Noorani', 'monthly', (current_date + interval '30 days')::date, true);
