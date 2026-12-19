-- ============================================================================
-- LA CORRALA ESCONDIDA — Permisos y RLS para Panel /admin (Supabase Auth)
-- ============================================================================
-- IMPORTANTE: Añade aquí los emails autorizados para gestionar /admin
-- (crea primero esos usuarios en Authentication -> Users en Supabase).

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.menu_items to authenticated;
grant select, insert, update, delete on public.events to authenticated;
grant select on public.menu_categories, public.venue_info, public.bookings to authenticated;

-- Función auxiliar para validar si el usuario autenticado es administrador
create or replace function public.is_corrala_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in (
    'serquin16@gmail.com'
    -- , 'email-de-tu-hija@gmail.com'
  );
$$;

-- Políticas de escritura para menu_items (solo admins)
drop policy if exists "Admin read all menu_items" on public.menu_items;
create policy "Admin read all menu_items" on public.menu_items
  for select to authenticated
  using (public.is_corrala_admin());

drop policy if exists "Admin insert menu_items" on public.menu_items;
create policy "Admin insert menu_items" on public.menu_items
  for insert to authenticated
  with check (public.is_corrala_admin());

drop policy if exists "Admin update menu_items" on public.menu_items;
create policy "Admin update menu_items" on public.menu_items
  for update to authenticated
  using (public.is_corrala_admin())
  with check (public.is_corrala_admin());

drop policy if exists "Admin delete menu_items" on public.menu_items;
create policy "Admin delete menu_items" on public.menu_items
  for delete to authenticated
  using (public.is_corrala_admin());

-- Políticas de escritura para events (solo admins)
drop policy if exists "Admin insert events" on public.events;
create policy "Admin insert events" on public.events
  for insert to authenticated
  with check (public.is_corrala_admin());

drop policy if exists "Admin update events" on public.events;
create policy "Admin update events" on public.events
  for update to authenticated
  using (public.is_corrala_admin())
  with check (public.is_corrala_admin());

drop policy if exists "Admin delete events" on public.events;
create policy "Admin delete events" on public.events
  for delete to authenticated
  using (public.is_corrala_admin());

-- Política de solo lectura para bookings (solo admins)
drop policy if exists "Admin read bookings" on public.bookings;
create policy "Admin read bookings" on public.bookings
  for select to authenticated
  using (public.is_corrala_admin());
