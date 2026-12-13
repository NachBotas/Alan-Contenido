-- War Room · Etapa 2: fecha y hora de la llamada con el closer
-- Pegar en Supabase → SQL Editor → Run. Se puede correr más de una vez.

alter table pipeline add column if not exists call_at timestamptz;  -- llamada agendada en el calendario de GHL
create index if not exists pipeline_por_llamada on pipeline (assigned_closer, call_at);
