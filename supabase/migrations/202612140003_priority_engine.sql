alter table public.complaints
  add column if not exists households_affected_known boolean not null default false,
  add column if not exists priority_override_level text check (priority_override_level is null or priority_override_level in ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  add column if not exists priority_override_score numeric(5,2) check (priority_override_score is null or priority_override_score between 0 and 100),
  add column if not exists priority_override_reason text,
  add column if not exists priority_override_actor_id uuid references public.profiles(id) on delete restrict,
  add column if not exists priority_override_at timestamptz;

alter table public.workflow_events drop constraint if exists workflow_events_event_type_check;
alter table public.workflow_events add constraint workflow_events_event_type_check check (event_type in (
  'COMPLAINT_CREATED', 'SCRUTINY_STARTED', 'COMPLAINT_ASSIGNED', 'INSPECTION_SUBMITTED',
  'RETURNED_TO_SCRUTINY', 'RETURNED_TO_FIELD', 'COMPLAINT_APPROVED', 'COMPLAINT_REJECTED',
  'PRIORITY_OVERRIDDEN', 'PRIORITY_OVERRIDE_REMOVED', 'CREATED', 'ASSIGNED', 'PRIORITY_CHANGED',
  'TRANSITIONED', 'INSPECTION_SUBMITTED_LEGACY', 'APPROVED', 'REJECTED', 'RETURNED', 'RESUBMITTED'
));

create index if not exists complaints_override_idx on public.complaints(priority_override_level) where priority_override_level is not null;

create or replace function public.set_priority_override(p_complaint_id uuid, p_expected_version integer, p_priority_level text, p_priority_score numeric, p_reason text)
returns public.complaints
language plpgsql security definer set search_path = public, auth as $$
declare actor public.profiles; complaint public.complaints; updated public.complaints;
begin
  select * into actor from public.workflow_actor();
  if actor.id is null then perform public.workflow_error('UNAUTHORIZED', 'An active authenticated officer is required.'); end if;
  if actor.role <> 'RECEIVING_OFFICER' then perform public.workflow_error('FORBIDDEN', 'Only receiving officers can override priority.'); end if;
  if p_complaint_id is null or p_expected_version is null or p_expected_version < 1 then perform public.workflow_error('VALIDATION', 'Complaint and expected version are required.'); end if;
  if p_priority_level not in ('LOW', 'MEDIUM', 'HIGH', 'URGENT') or p_priority_score is null or p_priority_score not between 0 and 100 or nullif(trim(p_reason), '') is null then perform public.workflow_error('VALIDATION', 'A valid priority and reason are required.'); end if;
  if (p_priority_level = 'LOW' and p_priority_score > 24) or (p_priority_level = 'MEDIUM' and (p_priority_score < 25 or p_priority_score > 49)) or (p_priority_level = 'HIGH' and (p_priority_score < 50 or p_priority_score > 74)) or (p_priority_level = 'URGENT' and p_priority_score < 75) then perform public.workflow_error('VALIDATION', 'Priority score does not match priority level.'); end if;
  select * into complaint from public.complaints where id = p_complaint_id for update;
  if complaint.id is null then perform public.workflow_error('NOT_FOUND', 'Complaint was not found.'); end if;
  if complaint.version <> p_expected_version then perform public.workflow_error('CONFLICT', 'The complaint changed. Refresh before trying again.'); end if;
  if complaint.current_state not in ('RECEIVED', 'SCRUTINY') then perform public.workflow_error('INVALID_STATE', 'Priority can only be overridden during intake or scrutiny.'); end if;
  update public.complaints set priority_override_level = p_priority_level, priority_override_score = p_priority_score, priority_override_reason = trim(p_reason), priority_override_actor_id = actor.id, priority_override_at = timezone('utc', now()), version = version + 1 where id = complaint.id returning * into updated;
  insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, reason, metadata) values (complaint.id, actor.id, 'OFFICER', 'PRIORITY_OVERRIDDEN', complaint.current_state, updated.current_state, trim(p_reason), jsonb_build_object('priority_level', p_priority_level, 'priority_score', p_priority_score, 'previous_priority_level', complaint.priority_level, 'previous_priority_score', complaint.priority_score));
  return updated;
end;
$$;

create or replace function public.clear_priority_override(p_complaint_id uuid, p_expected_version integer, p_reason text)
returns public.complaints
language plpgsql security definer set search_path = public, auth as $$
declare actor public.profiles; complaint public.complaints; updated public.complaints;
begin
  select * into actor from public.workflow_actor();
  if actor.id is null then perform public.workflow_error('UNAUTHORIZED', 'An active authenticated officer is required.'); end if;
  if actor.role <> 'RECEIVING_OFFICER' then perform public.workflow_error('FORBIDDEN', 'Only receiving officers can remove priority overrides.'); end if;
  if p_expected_version is null or nullif(trim(p_reason), '') is null then perform public.workflow_error('VALIDATION', 'Expected version and reason are required.'); end if;
  select * into complaint from public.complaints where id = p_complaint_id for update;
  if complaint.id is null then perform public.workflow_error('NOT_FOUND', 'Complaint was not found.'); end if;
  if complaint.version <> p_expected_version then perform public.workflow_error('CONFLICT', 'The complaint changed. Refresh before trying again.'); end if;
  if complaint.priority_override_level is null then perform public.workflow_error('INVALID_STATE', 'This complaint has no active priority override.'); end if;
  update public.complaints set priority_override_level = null, priority_override_score = null, priority_override_reason = null, priority_override_actor_id = null, priority_override_at = null, version = version + 1 where id = complaint.id returning * into updated;
  insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, reason, metadata) values (complaint.id, actor.id, 'OFFICER', 'PRIORITY_OVERRIDE_REMOVED', complaint.current_state, updated.current_state, trim(p_reason), jsonb_build_object('previous_priority_level', complaint.priority_override_level, 'previous_priority_score', complaint.priority_override_score));
  return updated;
end;
$$;

revoke all on function public.set_priority_override(uuid, integer, text, numeric, text) from public;
revoke all on function public.clear_priority_override(uuid, integer, text) from public;
grant execute on function public.set_priority_override(uuid, integer, text, numeric, text) to authenticated;
grant execute on function public.clear_priority_override(uuid, integer, text) to authenticated;
