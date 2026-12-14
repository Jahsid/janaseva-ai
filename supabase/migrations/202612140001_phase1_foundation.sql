create extension if not exists "pgcrypto";

create sequence if not exists public.complaint_reference_seq;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 1 and 160),
  role text not null check (role in ('RECEIVING_OFFICER', 'FIELD_OFFICER', 'REVIEWING_OFFICER')),
  office_name text not null check (char_length(trim(office_name)) between 1 and 200),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique default ('JSA-' || to_char(timezone('utc', now()), 'YYYY') || '-' || lpad(nextval('public.complaint_reference_seq')::text, 6, '0')),
  category text not null check (category in ('WATER_SHORTAGE', 'WATER_LEAKAGE')),
  title text not null check (char_length(trim(title)) between 1 and 240),
  description text not null check (char_length(trim(description)) between 1 and 10000),
  location text not null check (char_length(trim(location)) between 1 and 500),
  ward_number integer check (ward_number is null or ward_number between 1 and 1000),
  households_affected integer not null default 0 check (households_affected >= 0),
  severity integer not null default 1 check (severity between 1 and 5),
  priority_score numeric(5,2) not null default 0 check (priority_score between 0 and 100),
  priority_level text not null default 'LOW' check (priority_level in ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  priority_reason text not null default 'Awaiting initial scrutiny',
  current_state text not null default 'RECEIVED' check (current_state in ('RECEIVED', 'SCRUTINY', 'FIELD_VERIFICATION', 'FINAL_REVIEW', 'RESOLVED', 'REJECTED')),
  assigned_officer_id uuid references public.profiles(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete restrict,
  due_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  resolved_at timestamptz,
  version integer not null default 1 check (version > 0)
);

create table if not exists public.field_inspections (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  officer_id uuid not null references public.profiles(id) on delete restrict,
  inspection_date date not null,
  observations text not null check (char_length(trim(observations)) between 1 and 10000),
  corrective_action text not null check (char_length(trim(corrective_action)) between 1 and 10000),
  resolution_evidence text not null check (char_length(trim(resolution_evidence)) between 1 and 10000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.workflow_events (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete restrict,
  actor_type text not null check (actor_type in ('OFFICER', 'SYSTEM')),
  event_type text not null check (event_type in ('CREATED', 'ASSIGNED', 'PRIORITY_CHANGED', 'TRANSITIONED', 'INSPECTION_SUBMITTED', 'APPROVED', 'REJECTED', 'RETURNED', 'RESUBMITTED')),
  previous_state text check (previous_state is null or previous_state in ('RECEIVED', 'SCRUTINY', 'FIELD_VERIFICATION', 'FINAL_REVIEW', 'RESOLVED', 'REJECTED')),
  new_state text check (new_state is null or new_state in ('RECEIVED', 'SCRUTINY', 'FIELD_VERIFICATION', 'FINAL_REVIEW', 'RESOLVED', 'REJECTED')),
  reason text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.ai_assistance_logs (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  requested_by uuid not null references public.profiles(id) on delete restrict,
  workflow_stage text not null check (workflow_stage in ('SCRUTINY', 'FIELD_VERIFICATION', 'FINAL_REVIEW')),
  model text not null check (char_length(trim(model)) between 1 and 120),
  prompt_version text not null check (char_length(trim(prompt_version)) between 1 and 80),
  recommendation jsonb not null,
  latency_ms integer check (latency_ms is null or latency_ms >= 0),
  status text not null check (status in ('SUCCEEDED', 'FAILED', 'TIMED_OUT', 'VALIDATION_FAILED')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists complaints_reference_number_idx on public.complaints(reference_number);
create index if not exists complaints_state_priority_idx on public.complaints(current_state, priority_score desc);
create index if not exists complaints_assigned_officer_idx on public.complaints(assigned_officer_id);
create index if not exists complaints_created_at_idx on public.complaints(created_at desc);
create index if not exists complaints_due_at_idx on public.complaints(due_at);
create index if not exists field_inspections_complaint_idx on public.field_inspections(complaint_id, created_at desc);
create index if not exists workflow_events_complaint_idx on public.workflow_events(complaint_id, created_at desc);
create index if not exists ai_logs_complaint_idx on public.ai_assistance_logs(complaint_id, created_at desc);

create or replace function public.set_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = timezone('utc', now()); return new; end; $$;
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists complaints_set_updated_at on public.complaints;
create trigger complaints_set_updated_at before update on public.complaints for each row execute function public.set_updated_at();
drop trigger if exists field_inspections_set_updated_at on public.field_inspections;
create trigger field_inspections_set_updated_at before update on public.field_inspections for each row execute function public.set_updated_at();

create or replace function public.current_officer_role() returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = (select auth.uid()) and is_active = true;
$$;
revoke all on function public.current_officer_role() from public;
grant execute on function public.current_officer_role() to authenticated;

alter table public.profiles enable row level security;
alter table public.complaints enable row level security;
alter table public.field_inspections enable row level security;
alter table public.workflow_events enable row level security;
alter table public.ai_assistance_logs enable row level security;

revoke all on public.profiles, public.complaints, public.field_inspections, public.workflow_events, public.ai_assistance_logs from anon;
revoke all on public.profiles, public.complaints, public.field_inspections, public.workflow_events, public.ai_assistance_logs from authenticated;
grant select on public.profiles, public.complaints, public.field_inspections, public.workflow_events, public.ai_assistance_logs to authenticated;

create policy profiles_select_active on public.profiles for select to authenticated using (
  id = (select auth.uid()) or public.current_officer_role() in ('RECEIVING_OFFICER', 'REVIEWING_OFFICER')
);

create policy complaints_select_by_role on public.complaints for select to authenticated using (
  public.current_officer_role() in ('RECEIVING_OFFICER', 'REVIEWING_OFFICER')
  or (public.current_officer_role() = 'FIELD_OFFICER' and assigned_officer_id = (select auth.uid()))
);

create policy inspections_select_by_role on public.field_inspections for select to authenticated using (
  officer_id = (select auth.uid())
  or public.current_officer_role() = 'REVIEWING_OFFICER'
  or (public.current_officer_role() = 'RECEIVING_OFFICER' and exists (select 1 from public.complaints c where c.id = complaint_id))
);

create policy workflow_events_select_by_role on public.workflow_events for select to authenticated using (
  actor_id = (select auth.uid())
  or public.current_officer_role() in ('RECEIVING_OFFICER', 'REVIEWING_OFFICER')
  or (public.current_officer_role() = 'FIELD_OFFICER' and exists (select 1 from public.complaints c where c.id = complaint_id and c.assigned_officer_id = (select auth.uid())))
);

create policy ai_logs_select_by_role on public.ai_assistance_logs for select to authenticated using (
  requested_by = (select auth.uid())
  or public.current_officer_role() in ('RECEIVING_OFFICER', 'REVIEWING_OFFICER')
  or (public.current_officer_role() = 'FIELD_OFFICER' and exists (select 1 from public.complaints c where c.id = complaint_id and c.assigned_officer_id = (select auth.uid())))
);
