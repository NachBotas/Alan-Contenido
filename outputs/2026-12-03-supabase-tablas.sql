-- War Room · Etapa 1: tablas
-- Pegar entero en Supabase → SQL Editor → Run. Se puede correr más de una vez.
--
-- leads:    todos los opt-ins de la landing (para atribución y CPL).
-- pipeline: solo los calificados (pasaron el corte de la pregunta de calificación)
--           y los P3 que suma /api/p3; es donde trabajan SDRs y closers. Un lead = una fila.
-- Las columnas ventas_dia / ventas_dia_piso guardan la respuesta a la pregunta de
-- calificación, sea cual sea (el nombre quedó del primer lanzamiento).
-- RLS activado y sin políticas: solo el servidor (service_role) lee y escribe.

create extension if not exists pgcrypto;

-- Actualiza updated_at en cada cambio
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- leads: todos los opt-ins ----------
create table if not exists leads (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  name             text not null,
  email            text not null unique check (email = lower(email)),
  phone            text,
  ventas_dia       text,      -- texto exacto de la opción elegida en la pregunta de calificación
  ventas_dia_piso  int,       -- value numérico de esa opción (piso)
  calificado       boolean,   -- true si ventas_dia_piso >= CORTE_CALIFICADO de la landing
  completo         boolean not null default false,  -- false = solo completó nombre, mail y WhatsApp
  tracking         jsonb not null default '{}',     -- utm_*, fbclid, fbc, fbp, referrer, event_id
  page             text,
  origen           text not null default 'landing'  -- landing | ghl (importado) | manual
);
drop trigger if exists leads_updated_at on leads;
create trigger leads_updated_at before update on leads
  for each row execute function set_updated_at();
alter table leads enable row level security;

-- ---------- pipeline: el War Room (solo calificados) ----------
create table if not exists pipeline (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  name             text not null,
  email            text not null unique check (email = lower(email)),
  phone            text,
  ventas_dia       text,
  tracking         jsonb not null default '{}',  -- copia del tracking + hitos, dials_log, asistencia, derivaciones, capi_sent...

  -- SDR
  assigned_sdr       text,          -- solo lo escribe el endpoint "claim"
  assigned_at        timestamptz,
  dials              int not null default 0,
  contacted          boolean,       -- contestó (WhatsApp o llamada)
  meaningful         boolean,       -- conversación de +2 min
  calificado_real    boolean,       -- el SDR confirmó que lo del form es verdad
  sdr_qualification  text check (sdr_qualification in ('preventa', 'nutricion')),
  agendo             boolean,
  assigned_closer    text,

  -- Closer
  show_up          boolean,
  outcome          text check (outcome in ('cerrado', 'no_cerrado', 'seguimiento')),
  programa         text,
  monto            numeric,
  medio_pago       text,
  comprobante      text,
  notas            text
);
drop trigger if exists pipeline_updated_at on pipeline;
create trigger pipeline_updated_at before update on pipeline
  for each row execute function set_updated_at();
alter table pipeline enable row level security;

create index if not exists pipeline_sin_asignar on pipeline (created_at desc) where assigned_sdr is null;
create index if not exists pipeline_por_sdr on pipeline (assigned_sdr);
create index if not exists pipeline_por_closer on pipeline (assigned_closer);
create index if not exists leads_por_fecha on leads (created_at desc);

-- War Room · Etapa 2: fecha y hora de la llamada con el closer
-- Pegar en Supabase → SQL Editor → Run. Se puede correr más de una vez.

alter table pipeline add column if not exists call_at timestamptz;  -- llamada agendada en el calendario de GHL
create index if not exists pipeline_por_llamada on pipeline (assigned_closer, call_at);
