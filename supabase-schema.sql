-- ============================================================
-- CarWash — Esquema para Supabase
-- Pega este archivo completo en: Supabase Dashboard > SQL Editor > New query > Run
-- ============================================================

-- Servicios del catálogo
create table if not exists servicios (
  id        bigint primary key,
  nombre    text not null,
  precio    numeric not null default 0,
  duracion  int
);

-- Estaciones de lavado
create table if not exists estaciones (
  id        int primary key,
  empleado  text not null
);

-- Tickets registrados
create table if not exists tickets (
  id                bigint primary key,
  fecha             timestamptz not null default now(),
  servicio_id       bigint,
  servicio_nombre   text not null,
  precio            numeric not null,
  estacion_id       int not null,
  estacion_empleado text,
  placa             text,
  cliente           text,
  detalles          jsonb
);
create index if not exists idx_tickets_fecha on tickets (fecha desc);
create index if not exists idx_tickets_estacion on tickets (estacion_id);

-- ============================================================
-- Seguridad (RLS): solo usuarios que iniciaron sesión (Supabase Auth).
-- La anon key sola no da acceso. Crea los usuarios en Authentication > Users
-- y desactiva "Allow new users to sign up" para que nadie se registre solo.
-- Volver a ejecutar este SQL reemplaza las políticas antiguas de acceso anónimo.
-- ============================================================
alter table servicios  enable row level security;
alter table estaciones enable row level security;
alter table tickets    enable row level security;

drop policy if exists "acceso_total_servicios" on servicios;
create policy "acceso_total_servicios" on servicios
  for all to authenticated using (true) with check (true);

drop policy if exists "acceso_total_estaciones" on estaciones;
create policy "acceso_total_estaciones" on estaciones
  for all to authenticated using (true) with check (true);

drop policy if exists "acceso_total_tickets" on tickets;
create policy "acceso_total_tickets" on tickets
  for all to authenticated using (true) with check (true);

-- ============================================================
-- Datos iniciales (solo si las tablas están vacías)
-- ============================================================
insert into servicios (id, nombre, precio, duracion) values
  (1, 'Lavado Básico', 150, 20),
  (2, 'Lavado + Aspirado', 250, 35),
  (3, 'Lavado Premium (motor + tapicería)', 500, 75),
  (4, 'Encerado', 400, 60)
on conflict (id) do nothing;

insert into estaciones (id, empleado) values
  (1, 'Lavador 1'), (2, 'Lavador 2'), (3, 'Lavador 3'), (4, 'Lavador 4')
on conflict (id) do nothing;

-- Si ya habías creado la base antes de esta versión, ejecuta también:
alter table tickets add column if not exists detalles jsonb;
