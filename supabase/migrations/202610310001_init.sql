-- NexTrans — schéma initial
-- Migration 0001

create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- Énumérations
-- ---------------------------------------------------------------------------
do $$ begin
  create type user_role as enum ('admin', 'driver', 'client');
exception when duplicate_object then null; end $$;

do $$ begin
  create type vehicle_status as enum ('available', 'in_transit', 'maintenance');
exception when duplicate_object then null; end $$;

do $$ begin
  create type shipment_status as enum ('pending', 'picked_up', 'in_transit', 'delivered', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type fuel_level as enum ('empty', 'quarter', 'half', 'three_quarters', 'full');
exception when duplicate_object then null; end $$;

do $$ begin
  create type invoice_status as enum ('draft', 'sent', 'paid', 'overdue', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type maintenance_status as enum ('scheduled', 'in_progress', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type vehicle_type as enum ('tracteur', 'porteur', 'utilitaire', 'frigorifique', 'citerne');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role user_role not null default 'client',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- vehicles
-- ---------------------------------------------------------------------------
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  registration_number text not null unique,
  model text not null,
  type vehicle_type not null default 'tracteur',
  status vehicle_status not null default 'available',
  capacity_kg numeric not null default 0,
  odometer_km integer not null default 0,
  next_maintenance_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- shipments
-- ---------------------------------------------------------------------------
create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  tracking_number text not null unique,
  sender_id uuid not null references public.profiles(id) on delete restrict,
  recipient_name text not null,
  recipient_phone text not null,
  origin text not null,
  destination text not null,
  status shipment_status not null default 'pending',
  vehicle_id uuid references public.vehicles(id) on delete set null,
  driver_id uuid references public.profiles(id) on delete set null,
  weight_kg numeric not null default 0,
  price numeric not null default 0,
  pickup_date timestamptz not null default now(),
  delivered_at timestamptz,
  signature_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- shipment_events
-- ---------------------------------------------------------------------------
create table if not exists public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  status shipment_status not null,
  location text not null,
  note text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- checklists
-- ---------------------------------------------------------------------------
create table if not exists public.checklists (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.profiles(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  shipment_id uuid references public.shipments(id) on delete set null,
  brakes_ok boolean not null default false,
  tires_ok boolean not null default false,
  lights_ok boolean not null default false,
  fluids_ok boolean not null default false,
  fuel_level fuel_level not null default 'full',
  comments text,
  checked_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- maintenance
-- ---------------------------------------------------------------------------
create table if not exists public.maintenance (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  type text not null,
  description text,
  cost numeric not null default 0,
  scheduled_at timestamptz not null default now(),
  completed_at timestamptz,
  status maintenance_status not null default 'scheduled',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- invoices
-- ---------------------------------------------------------------------------
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  shipment_id uuid not null references public.shipments(id) on delete restrict,
  client_id uuid not null references public.profiles(id) on delete restrict,
  amount numeric not null default 0,
  tax numeric not null default 0,
  status invoice_status not null default 'draft',
  issued_at timestamptz not null default now(),
  due_date timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists idx_shipments_status on public.shipments(status);
create index if not exists idx_shipments_sender on public.shipments(sender_id);
create index if not exists idx_shipments_driver on public.shipments(driver_id);
create index if not exists idx_shipments_vehicle on public.shipments(vehicle_id);
create index if not exists idx_shipments_tracking on public.shipments(tracking_number);
create index if not exists idx_events_shipment on public.shipment_events(shipment_id, created_at);
create index if not exists idx_checklists_driver on public.checklists(driver_id, checked_at);
create index if not exists idx_invoices_client on public.invoices(client_id);
create index if not exists idx_maintenance_vehicle on public.maintenance(vehicle_id);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_vehicles_updated_at on public.vehicles;
create trigger trg_vehicles_updated_at before update on public.vehicles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_shipments_updated_at on public.shipments;
create trigger trg_shipments_updated_at before update on public.shipments
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- handle_new_user trigger
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'client'),
    new.raw_user_meta_data->>'phone'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Storage bucket for documents
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;
