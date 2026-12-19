-- ============================================================================
-- LA CORRALA ESCONDIDA — Esquema Inicial + Datos Semilla (Supabase / Postgres)
-- ============================================================================

-- 1. Información del local (singleton)
create table if not exists public.venue_info (
  id integer primary key default 1 check (id = 1),
  name text not null,
  tagline text not null,
  short_story text not null,
  address text not null,
  postal_code text not null,
  city text not null,
  province text not null,
  phone text not null,
  whatsapp_url text not null,
  instagram_handle text not null,
  instagram_url text not null,
  email text not null,
  google_maps_url text not null,
  opening_hours jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Categorías de la carta
create table if not exists public.menu_categories (
  id text primary key,
  name text not null,
  description text not null,
  sort_order integer not null default 1
);

-- 3. Platos y cócteles de la carta
create table if not exists public.menu_items (
  id text primary key,
  category_id text not null references public.menu_categories(id) on update cascade on delete restrict,
  name text not null,
  description text not null,
  price numeric(10, 2) not null,
  allergens text[] not null default '{}',
  is_vegan boolean not null default false,
  is_gluten_free boolean not null default false,
  is_recommended boolean not null default false,
  is_alcohol_free boolean not null default false,
  pairing_note text,
  available boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Agenda de eventos
create table if not exists public.events (
  id text primary key,
  slug text not null unique,
  title text not null,
  subtitle text not null,
  event_type text not null check (event_type in ('monologo', 'magia', 'musica', 'bingo_musical', 'cata')),
  date_iso date not null,
  start_time text not null,
  doors_time text,
  price numeric(10, 2),
  status text not null check (status in ('available', 'few_left', 'sold_out', 'free_entry')),
  spots_left integer,
  description text not null,
  artist text not null,
  ticket_url text,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Reservas y consultas de grupos (WF-01A / WF-01B / WF-03)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_id text not null unique,
  kind text not null default 'table' check (kind in ('table', 'group')),
  name text not null,
  phone text not null,
  email text,
  booking_date date not null,
  booking_time text,
  guests integer not null check (guests > 0 and guests <= 80),
  zone_preference text,
  event_type text,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'rejected', 'cancelled')),
  decided_by text,
  decided_at timestamptz,
  review_sent_at timestamptz,
  source text not null default 'web-lacorrala',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Seguridad (Row Level Security + Permisos de esquema)
-- ============================================================================
grant usage on schema public to anon, authenticated, service_role;
grant select on public.venue_info, public.menu_categories, public.menu_items, public.events to anon, authenticated;
grant all on table public.bookings to service_role;

alter table public.venue_info enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.events enable row level security;
alter table public.bookings enable row level security;

-- Lectura pública solo para contenido de la web (nunca bookings)
drop policy if exists "Public read venue_info" on public.venue_info;
create policy "Public read venue_info" on public.venue_info
  for select using (true);

drop policy if exists "Public read menu_categories" on public.menu_categories;
create policy "Public read menu_categories" on public.menu_categories
  for select using (true);

drop policy if exists "Public read menu_items" on public.menu_items;
create policy "Public read menu_items" on public.menu_items
  for select using (available = true);

drop policy if exists "Public read events" on public.events;
create policy "Public read events" on public.events
  for select using (true);

-- ============================================================================
-- Datos iniciales (Seed desde MockContentProvider)
-- ============================================================================
insert into public.venue_info (
  id, name, tagline, short_story, address, postal_code, city, province,
  phone, whatsapp_url, instagram_handle, instagram_url, email, google_maps_url, opening_hours
) values (
  1,
  'La Corrala Escondida',
  'Taberna rústica, coctelería de autor y noches con duende en el corazón de Alcalá.',
  'Escondida tras un portón de madera centenaria en la Calle Damas, nuestra corrala recupera el alma de las antiguas casas de vecinos complutenses: vigas vistas, luz de candil, cocina honesta para compartir y una barra de coctelería pensada para alargar la sobremesa sin prisas.',
  'Calle Damas, 9',
  '28801',
  'Alcalá de Henares',
  'Madrid',
  '+34 918 824 510',
  'https://wa.me/34600123456?text=Hola%20La%20Corrala%20Escondida,%20me%20gustar%C3%ADa%20consultar%20para%20reservar%20mesa',
  '@lacorralaescondida',
  'https://instagram.com/lacorralaescondida',
  'hola@lacorralaescondida.es',
  'https://maps.google.com/?q=Calle+Damas+9+Alcala+de+Henares',
  '[
    {"days": "Miércoles y Jueves", "hours": "18:30 – 01:00"},
    {"days": "Viernes y Sábado", "hours": "13:00 – 02:30", "note": "Cocina hasta las 23:45"},
    {"days": "Domingo", "hours": "13:00 – 23:00", "note": "Sesión vermut desde las 13:00"},
    {"days": "Lunes y Martes", "hours": "Cerrado por descanso"}
  ]'::jsonb
) on conflict (id) do nothing;

insert into public.menu_categories (id, name, description, sort_order) values
  ('tapas', 'Para Abrir Boca', 'Bocados de taberna y platillos pensados para el primer brindis.', 1),
  ('raciones', 'Raciones al Centro', 'Brasa, cuchara y producto de cercanía para compartir en la corrala.', 2),
  ('burgers', 'Brioches & Burgers', 'Carne de la Sierra de Guadarrama y opciones vegetales en pan artesano.', 3),
  ('cocteleria', 'Coctelería de Autor', 'Maceraciones caseras, destilados nobles y sin alcohol con carácter.', 4),
  ('vinos', 'Vinos & Vermuts', 'Selección de bodegas de Madrid, clásicas y vermut de grifo.', 5),
  ('postres', 'Dulce Final', 'Recetas caseras con guiños a la tradición de Alcalá.', 6)
on conflict (id) do nothing;

insert into public.menu_items (
  id, category_id, name, description, price, allergens, is_vegan, is_gluten_free, is_recommended, is_alcohol_free, pairing_note, available
) values
  ('tapa-gilda-ahumada', 'tapas', 'Gilda de la Corrala (2 uds.)', 'Anchoa del Cantábrico, aceituna gordal aliñada, piparra vasca y velo de aceite ahumado.', 5.50, '{"pescado"}', false, true, false, false, null, true),
  ('tapa-croquetas-cecina', 'tapas', 'Croquetas de Cecina y Queso Curado (6 uds.)', 'Bechamel melosa a fuego lento con cecina de León curada al roble y lascas de oveja.', 9.50, '{"gluten","lacteos","huevo"}', false, false, true, false, null, true),
  ('tapa-berenjena-miel', 'tapas', 'Berenjena Crujiente en Miel de la Alcarria', 'Bastones dorados en tempura ligera de cerveza tostada, miel de romero y sésamo negro.', 8.50, '{"gluten"}', false, false, false, false, null, true),
  ('tapa-hummus-garbanzo', 'tapas', 'Crema de Garbanzo Tostado y Comino', 'Con aceite de pimentón de La Vera, granada fresca y pan pita horneado al momento.', 8.00, '{"gluten"}', true, false, false, false, null, true),
  ('racion-torreznos', 'raciones', 'Torreznos de Soria en Dos Cocciones', 'Corteza suflada y crujiente con patata revolcona al pimentón agridulce.', 12.50, '{}', false, true, true, false, null, true),
  ('racion-alcachofas', 'raciones', 'Alcachofas Confitadas a la Brasa', 'Flores tiernas marcadas al carbón con crema de boletus y crujiente de jamón ibérico.', 14.00, '{"lacteos"}', false, true, false, false, null, true),
  ('racion-tabla-quesos', 'raciones', 'Tabla de Quesos Artesanos Madrileños', 'Cuatro curaciones de campo, membrillo casero, nueces tostadas y regañás de aceite.', 16.50, '{"lacteos","gluten","frutos_secos"}', false, false, false, false, null, true),
  ('racion-tacos-carrillera', 'raciones', 'Tacos de Carrillera al Vino Tinto (3 uds.)', 'Guisada 6 horas en Garnacha de Madrid, cebolla encurtida y cilantro fresco.', 13.50, '{"gluten","sulfitos"}', false, false, false, false, null, true),
  ('burger-corrala', 'burgers', 'Burger La Corrala (180 g)', 'Vaca madurada de Guadarrama, cheddar curado, bacon ahumado, cebolla caramelizada al Pedro Ximénez y salsa secreta en brioche.', 14.50, '{"gluten","lacteos","huevo","mostaza","sulfitos"}', false, false, true, false, null, true),
  ('burger-pulled', 'burgers', 'Brioche de Costilla Deshilachada', 'Cocción lenta en cerveza negra, col lombarda encurtida y mayo suave de chipotle.', 13.50, '{"gluten","huevo","mostaza"}', false, false, false, false, null, true),
  ('burger-setas-vegana', 'burgers', 'Burger Portobello & Heura a la Parrilla', 'Seta portobello asada, medallón vegetal a la brasa, aguacate y alioli vegano de ajo negro.', 13.00, '{"gluten","soja","mostaza"}', true, false, false, false, null, true),
  ('coctel-negroni-corral', 'cocteleria', 'Negroni del Corral', 'Ginebra seca macerada con piel de naranja tostada, vermut rojo reserva, Campari y golpe de humo de romero.', 11.50, '{"sulfitos"}', false, false, true, false, 'Ideal con nuestra tabla de quesos curados.', true),
  ('coctel-mula-cervantes', 'cocteleria', 'Mula de Cervantes', 'Vodka infusionado en jengibre fresco, lima exprimida, sirope de miel de la Alcarria y ginger beer artesanal.', 10.50, '{}', false, true, false, false, null, true),
  ('coctel-humo-henares', 'cocteleria', 'Humo de Henares (Old Fashioned)', 'Bourbon envejecido en roble, azúcar demerara quemado, amargo de cacao y twist de naranja amarga.', 12.00, '{}', false, false, true, false, null, true),
  ('coctel-azahar-sin', 'cocteleria', 'Patio de Azahar (0,0% Sin Alcohol)', 'Destilado botánico sin alcohol, cordial de flor de azahar, pomelo rosa y tónica de cardamomo.', 8.50, '{}', true, false, false, true, null, true),
  ('vino-vermut-grifo', 'vinos', 'Vermut Rojo de Grifo de la Casa', 'Servido bien frío con aceituna gordal, media luna de naranja y sifón al gusto.', 4.50, '{"sulfitos"}', false, false, false, false, null, true),
  ('vino-garnacha-madrid', 'vinos', 'Copa Garnacha Vieja (D.O. Vinos de Madrid)', 'Tinto de parcela de San Martín de Valdeiglesias: fruta roja madura, mineral y paso sedoso.', 4.80, '{"sulfitos"}', true, false, false, false, null, true),
  ('vino-albarino', 'vinos', 'Copa Albariño sobre Lías (Rías Baixas)', 'Fresco, salino y aromático, con notas de manzana verde y hueso.', 4.60, '{"sulfitos"}', true, false, false, false, null, true),
  ('postre-costrada', 'postres', 'Costrada de Alcalá en Vaso', 'Nuestra versión cremosa del clásico complutense: hojaldre caramelizado, crema pastelera de vainilla y merengue tostado.', 6.50, '{"gluten","lacteos","huevo"}', false, false, true, false, null, true),
  ('postre-tarta-queso', 'postres', 'Tarta de Queso al Horno', 'Corazón fundente de queso de oveja y cabra con base crujiente de galleta tostada.', 6.80, '{"gluten","lacteos","huevo"}', false, false, false, false, null, true)
on conflict (id) do nothing;

insert into public.events (
  id, slug, title, subtitle, event_type, date_iso, start_time, doors_time, price, status, spots_left, description, artist, featured
) values
  ('evt-monologo-navidad', 'noche-de-monologos-navidad', 'Noche de Monólogos en la Corrala', 'Stand-up comedy íntimo a la luz de las velas', 'monologo', '2026-12-26', '21:30', '20:45', 12.00, 'few_left', 6, 'Dos cómicos habituales del circuito madrileño comparten escenario en formato club: risas cercanas, copa en mano y sin cuarta pared bajo las vigas de la corrala.', 'Marta Gálvez & Álvaro Rey', true),
  ('evt-magia-cerca', 'magia-de-cerca-entre-copas', 'Magia de Cerca entre Copas', 'Ilusionismo a un palmo de tu mesa', 'magia', '2027-01-02', '21:00', '20:30', 14.00, 'available', 18, 'Cartomagia, mentalismo y pequeños imposibles en un pase exclusivo para 30 personas. Incluye consumición de bienvenida (vermut, cerveza artesana o cóctel sin alcohol).', 'El Mago Saldaña', true),
  ('evt-acustico-boleros', 'sesion-acustica-boleros-indie', 'Sesión Acústica: Boleros & Indie', 'Voz, guitarra española y contrabajo en directo', 'musica', '2027-01-09', '22:00', '21:00', null, 'free_entry', null, 'Entrada libre hasta completar aforo. Versiones íntimas que cruzan el bolero clásico con el indie acústico español mientras cenas o tomas un cóctel.', 'Dúo Madreselva', true),
  ('evt-bingo-musical', 'bingo-musical-corrala', 'Bingo Musical de la Corrala', 'Temazos de los 80, 90 y 2000 con premios de la barra', 'bingo_musical', '2027-01-15', '21:30', '21:00', 8.00, 'available', 22, 'Aquí no se cantan números, se cantan estribillos. Dos rondas de cartones, chupitos sorpresa en las líneas y ronda de cócteles para el bingo ganador.', 'DJ & Maestro de Ceremonias: Lucas Vega', false),
  ('evt-cata-vinos-madrid', 'cata-vermuts-y-vinos-madrid', 'Cata Guiada: Vinos de Madrid & Vermut', '4 referencias con maridaje de tapas de la casa', 'cata', '2026-12-20', '19:30', '19:15', 22.00, 'sold_out', 0, 'Recorrido por uvas autóctonas de la Comunidad de Madrid y vermut artesano, acompañado de cuatro bocados preparados por nuestra cocina.', 'Sumiller Elena Morales', false)
on conflict (id) do nothing;
