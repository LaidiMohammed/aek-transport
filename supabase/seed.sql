-- NexTrans — données de démonstration (Supabase)
-- À exécuter après les migrations, via `supabase db reset` ou le SQL editor.

-- ---------------------------------------------------------------------------
-- Utilisateurs Auth
-- ---------------------------------------------------------------------------
insert into auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data, role, aud, created_at, updated_at)
values
  ('11111111-1111-1111-1111-111111111111', 'admin@nextrans.demo', crypt('Demo1234!', gen_salt('bf')), now(), '{"full_name":"Nadia Belkacem","role":"admin","phone":"+33 6 10 20 30 40"}', 'authenticated', 'authenticated', now(), now()),
  ('22222222-2222-2222-2222-222222222222', 'driver@nextrans.demo', crypt('Demo1234!', gen_salt('bf')), now(), '{"full_name":"Karim Haddad","role":"driver","phone":"+33 6 11 22 33 44"}', 'authenticated', 'authenticated', now(), now()),
  ('33333333-3333-3333-3333-333333333333', 'client@nextrans.demo', crypt('Demo1234!', gen_salt('bf')), now(), '{"full_name":"Camille Laurent","role":"client","phone":"+33 6 77 88 99 00"}', 'authenticated', 'authenticated', now(), now())
on conflict (id) do nothing;

-- profiles (trigger handle_new_user les crée, mais on s'assure)
insert into public.profiles (id, full_name, role, phone)
values
  ('11111111-1111-1111-1111-111111111111', 'Nadia Belkacem', 'admin', '+33 6 10 20 30 40'),
  ('22222222-2222-2222-2222-222222222222', 'Karim Haddad', 'driver', '+33 6 11 22 33 44'),
  ('33333333-3333-3333-3333-333333333333', 'Camille Laurent', 'client', '+33 6 77 88 99 00')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Véhicules
-- ---------------------------------------------------------------------------
insert into public.vehicles (id, registration_number, model, type, status, capacity_kg, odometer_km, next_maintenance_at)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'NX-482-QT', 'Renault T High 480', 'tracteur', 'available', 24000, 184200, current_date + 14),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'NX-119-BL', 'Mercedes Actros 2545', 'porteur', 'in_transit', 18000, 241800, current_date + 28),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'NX-736-KP', 'Volvo FH 460', 'tracteur', 'in_transit', 25000, 312500, current_date + 6),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'NX-204-VD', 'Iveco Daily 35S16', 'utilitaire', 'in_transit', 3500, 92400, current_date + 45),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'NX-881-RS', 'Scania R450', 'tracteur', 'maintenance', 24000, 287600, current_date - 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', 'NX-555-MC', 'Ford Transit Custom', 'utilitaire', 'available', 1400, 67200, current_date + 60)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Missions
-- ---------------------------------------------------------------------------
insert into public.shipments (id, tracking_number, sender_id, recipient_name, recipient_phone, origin, destination, status, vehicle_id, driver_id, weight_kg, price, pickup_date, notes)
values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 'NXT-26-1042', '33333333-3333-3333-3333-333333333333', 'Atelier Lumière', '+33 4 72 00 11 22', 'Paris', 'Lyon', 'in_transit', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '22222222-2222-2222-2222-222222222222', 420, 890, now() - interval '1 day', 'Fragile — haute valeur'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 'NXT-26-1044', '33333333-3333-3333-3333-333333333333', 'Maison Solaire', '+33 5 61 00 12 34', 'Marseille', 'Toulouse', 'delivered', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '22222222-2222-2222-2222-222222222222', 680, 740, now() - interval '3 days', '')
on conflict (id) do nothing;

insert into public.shipment_events (shipment_id, status, location, note, created_by)
values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 'pending', 'Paris', 'Mission créée et validée', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 'picked_up', 'Paris', 'Colis pris en charge', '22222222-2222-2222-2222-222222222222'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 'in_transit', 'Dijon', 'En route vers Lyon', '22222222-2222-2222-2222-222222222222'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 'pending', 'Marseille', 'Mission créée', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 'picked_up', 'Marseille', 'Colis pris en charge', '22222222-2222-2222-2222-222222222222'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 'in_transit', 'Montpellier', 'En route vers Toulouse', '22222222-2222-2222-2222-222222222222'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 'delivered', 'Toulouse', 'Livraison effectuée', '22222222-2222-2222-2222-222222222222');

update public.shipments set delivered_at = now() - interval '1 day' where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2';

-- ---------------------------------------------------------------------------
-- Facture
-- ---------------------------------------------------------------------------
insert into public.invoices (invoice_number, shipment_id, client_id, amount, tax, status, issued_at, due_date)
values ('NXT-FAC-2026-0001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '33333333-3333-3333-3333-333333333333', 740, 148, 'paid', now() - interval '1 day', now() + interval '29 days')
on conflict (invoice_number) do nothing;
