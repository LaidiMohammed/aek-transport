-- NexTrans — RLS, helpers et RPC
-- Migration 0002

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.current_role()
returns user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------------------
-- RLS enable
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.shipments enable row level security;
alter table public.shipment_events enable row level security;
alter table public.checklists enable row level security;
alter table public.maintenance enable row level security;
alter table public.invoices enable row level security;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- vehicles
-- ---------------------------------------------------------------------------
drop policy if exists "vehicles_select_authenticated" on public.vehicles;
create policy "vehicles_select_authenticated" on public.vehicles
  for select using (auth.uid() is not null);

drop policy if exists "vehicles_admin_all" on public.vehicles;
create policy "vehicles_admin_all" on public.vehicles
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- shipments
-- ---------------------------------------------------------------------------
drop policy if exists "shipments_select" on public.shipments;
create policy "shipments_select" on public.shipments
  for select using (
    public.is_admin()
    or sender_id = auth.uid()
    or driver_id = auth.uid()
  );

drop policy if exists "shipments_insert" on public.shipments;
create policy "shipments_insert" on public.shipments
  for insert with check (
    public.is_admin()
    or sender_id = auth.uid()
  );

drop policy if exists "shipments_update_admin" on public.shipments;
create policy "shipments_update_admin" on public.shipments
  for update using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- shipment_events
-- ---------------------------------------------------------------------------
drop policy if exists "events_select" on public.shipment_events;
create policy "events_select" on public.shipment_events
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.shipments s
      where s.id = shipment_id
        and (s.sender_id = auth.uid() or s.driver_id = auth.uid())
    )
  );

drop policy if exists "events_insert_admin" on public.shipment_events;
create policy "events_insert_admin" on public.shipment_events
  for insert with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- checklists
-- ---------------------------------------------------------------------------
drop policy if exists "checklists_select" on public.checklists;
create policy "checklists_select" on public.checklists
  for select using (
    public.is_admin()
    or driver_id = auth.uid()
  );

drop policy if exists "checklists_insert_driver" on public.checklists;
create policy "checklists_insert_driver" on public.checklists
  for insert with check (
    driver_id = auth.uid()
    and (public.current_role() = 'driver' or public.is_admin())
  );

-- ---------------------------------------------------------------------------
-- maintenance
-- ---------------------------------------------------------------------------
drop policy if exists "maintenance_admin_all" on public.maintenance;
create policy "maintenance_admin_all" on public.maintenance
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "maintenance_driver_select" on public.maintenance;
create policy "maintenance_driver_select" on public.maintenance
  for select using (
    exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id
    )
    and auth.uid() is not null
  );

-- ---------------------------------------------------------------------------
-- invoices
-- ---------------------------------------------------------------------------
drop policy if exists "invoices_select" on public.invoices;
create policy "invoices_select" on public.invoices
  for select using (
    public.is_admin()
    or client_id = auth.uid()
  );

drop policy if exists "invoices_admin_all" on public.invoices;
create policy "invoices_admin_all" on public.invoices
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage policies (documents bucket)
-- ---------------------------------------------------------------------------
drop policy if exists "documents_admin_all" on storage.objects;
create policy "documents_admin_all" on storage.objects
  for all using (bucket_id = 'documents' and public.is_admin())
  with check (bucket_id = 'documents' and public.is_admin());

drop policy if exists "documents_owner_read" on storage.objects;
create policy "documents_owner_read" on storage.objects
  for select using (
    bucket_id = 'documents'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- RPC : suivi public
-- ---------------------------------------------------------------------------
create or replace function public.track_shipment(p_tracking text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_shipment public.shipments%rowtype;
  v_vehicle public.vehicles%rowtype;
  v_events jsonb;
begin
  select * into v_shipment
  from public.shipments
  where lower(tracking_number) = lower(trim(p_tracking));

  if not found then
    return null;
  end if;

  if v_shipment.vehicle_id is not null then
    select * into v_vehicle from public.vehicles where id = v_shipment.vehicle_id;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'status', e.status,
    'location', e.location,
    'note', e.note,
    'createdAt', e.created_at
  ) order by e.created_at), '[]'::jsonb)
  into v_events
  from public.shipment_events e
  where e.shipment_id = v_shipment.id;

  return jsonb_build_object(
    'trackingNumber', v_shipment.tracking_number,
    'status', v_shipment.status,
    'origin', v_shipment.origin,
    'destination', v_shipment.destination,
    'recipientName', v_shipment.recipient_name,
    'pickupDate', v_shipment.pickup_date,
    'deliveredAt', v_shipment.delivered_at,
    'createdAt', v_shipment.created_at,
    'weightKg', v_shipment.weight_kg,
    'events', v_events,
    'vehicleLabel', case when v_vehicle.id is null then null else v_vehicle.model || ' · ' || v_vehicle.registration_number end
  );
end;
$$;

grant execute on function public.track_shipment(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- RPC : mise à jour de statut par le chauffeur
-- ---------------------------------------------------------------------------
create or replace function public.set_shipment_status(
  p_shipment_id uuid,
  p_status shipment_status,
  p_note text default null,
  p_location text default null
)
returns public.shipments
language plpgsql
security definer
set search_path = public
as $$
declare
  v_shipment public.shipments%rowtype;
  v_vehicle public.vehicles%rowtype;
begin
  select * into v_shipment from public.shipments where id = p_shipment_id;
  if not found then
    raise exception 'Mission introuvable';
  end if;

  if v_shipment.driver_id is distinct from auth.uid() and not public.is_admin() then
    raise exception 'Accès refusé';
  end if;

  -- transitions autorisées
  if not (
    (v_shipment.status = 'pending' and p_status in ('picked_up','cancelled')) or
    (v_shipment.status = 'picked_up' and p_status in ('in_transit','cancelled')) or
    (v_shipment.status = 'in_transit' and p_status in ('delivered','cancelled')) or
    public.is_admin()
  ) then
    raise exception 'Transition non autorisée';
  end if;

  update public.shipments
  set status = p_status,
      delivered_at = case when p_status = 'delivered' then now() else delivered_at end,
      updated_at = now()
  where id = p_shipment_id
  returning * into v_shipment;

  insert into public.shipment_events (shipment_id, status, location, note, created_by)
  values (
    p_shipment_id,
    p_status,
    coalesce(p_location, v_shipment.destination),
    coalesce(p_note, 'Mise à jour de statut'),
    auth.uid()
  );

  if v_shipment.vehicle_id is not null then
    select * into v_vehicle from public.vehicles where id = v_shipment.vehicle_id;
    if p_status in ('delivered','cancelled') then
      if not exists (select 1 from public.shipments where vehicle_id = v_vehicle.id and id <> p_shipment_id and status in ('pending','picked_up','in_transit')) then
        if v_vehicle.status <> 'maintenance' then
          update public.vehicles set status = 'available', updated_at = now() where id = v_vehicle.id;
        end if;
      end if;
    elsif p_status in ('picked_up','in_transit') then
      update public.vehicles set status = 'in_transit', updated_at = now() where id = v_vehicle.id;
    end if;
  end if;

  -- facture automatique à la livraison
  if p_status = 'delivered' then
    insert into public.invoices (invoice_number, shipment_id, client_id, amount, tax, status, issued_at, due_date)
    select
      'NXT-FAC-' || to_char(now(), 'YYYY') || '-' || lpad((count(*) + 1)::text, 4, '0'),
      v_shipment.id,
      v_shipment.sender_id,
      v_shipment.price,
      round(v_shipment.price * 0.2, 2),
      'sent',
      now(),
      now() + interval '30 days'
    from public.invoices
    where not exists (select 1 from public.invoices where shipment_id = v_shipment.id);
  end if;

  return v_shipment;
end;
$$;

grant execute on function public.set_shipment_status(uuid, shipment_status, text, text) to authenticated;
