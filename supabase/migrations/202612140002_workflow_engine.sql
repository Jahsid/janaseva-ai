alter table public.complaints
  add column if not exists scrutiny_remarks text,
  add column if not exists decision_remarks text,
  add column if not exists return_reason text,
  add column if not exists decision_actor_id uuid references public.profiles(id) on delete restrict,
  add column if not exists decision_at timestamptz;

alter table public.field_inspections
  add column if not exists submission_remarks text;

alter table public.workflow_events drop constraint if exists workflow_events_event_type_check;
alter table public.workflow_events add constraint workflow_events_event_type_check check (event_type in (
  'COMPLAINT_CREATED', 'SCRUTINY_STARTED', 'COMPLAINT_ASSIGNED', 'INSPECTION_SUBMITTED',
  'RETURNED_TO_SCRUTINY', 'RETURNED_TO_FIELD', 'COMPLAINT_APPROVED', 'COMPLAINT_REJECTED',
  'CREATED', 'ASSIGNED', 'PRIORITY_CHANGED', 'TRANSITIONED', 'INSPECTION_SUBMITTED_LEGACY', 'APPROVED', 'REJECTED', 'RETURNED', 'RESUBMITTED'
));

create or replace function public.workflow_actor() returns public.profiles
language sql stable security definer set search_path = public as $$
  select p from public.profiles p where p.id = (select auth.uid()) and p.is_active = true;
$$;

create or replace function public.workflow_error(p_code text, p_message text) returns void
language plpgsql immutable as $$
begin raise exception using errcode = 'P0001', message = p_code || ': ' || p_message; end;
$$;

create or replace function public.create_complaint(p_payload jsonb)
returns public.complaints
language plpgsql security definer set search_path = public, auth as $$
declare
  actor public.profiles;
  created public.complaints;
  category_value text := p_payload->>'category';
  title_value text := nullif(trim(p_payload->>'title'), '');
  description_value text := nullif(trim(p_payload->>'description'), '');
  location_value text := nullif(trim(p_payload->>'location'), '');
  ward_value integer := nullif(p_payload->>'ward_number', '')::integer;
  households_value integer := coalesce(nullif(p_payload->>'households_affected', '')::integer, 0);
  severity_value integer := coalesce(nullif(p_payload->>'severity', '')::integer, 1);
  due_value timestamptz := nullif(p_payload->>'due_at', '')::timestamptz;
begin
  select * into actor from public.workflow_actor();
  if actor.id is null then perform public.workflow_error('UNAUTHORIZED', 'An active authenticated officer is required.'); end if;
  if actor.role <> 'RECEIVING_OFFICER' then perform public.workflow_error('FORBIDDEN', 'Only receiving officers can create complaints.'); end if;
  if category_value not in ('WATER_SHORTAGE', 'WATER_LEAKAGE') then perform public.workflow_error('VALIDATION', 'A supported complaint category is required.'); end if;
  if title_value is null or char_length(title_value) > 240 then perform public.workflow_error('VALIDATION', 'A complaint title is required.'); end if;
  if description_value is null or char_length(description_value) > 10000 then perform public.workflow_error('VALIDATION', 'A complaint description is required.'); end if;
  if location_value is null or char_length(location_value) > 500 then perform public.workflow_error('VALIDATION', 'A complaint location is required.'); end if;
  if households_value < 0 or severity_value not between 1 and 5 then perform public.workflow_error('VALIDATION', 'Households and severity are invalid.'); end if;
  insert into public.complaints (category, title, description, location, ward_number, households_affected, households_affected_known, severity, due_at, created_by)
  values (category_value, title_value, description_value, location_value, ward_value, households_value, coalesce((p_payload->>'households_known')::boolean, false), severity_value, due_value, actor.id)
  returning * into created;
  insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, metadata)
  values (created.id, actor.id, 'OFFICER', 'COMPLAINT_CREATED', null, 'RECEIVED', jsonb_build_object('reference_number', created.reference_number));
  return created;
end;
$$;

create or replace function public.workflow_transition(p_complaint_id uuid, p_expected_version integer, p_action text, p_payload jsonb default '{}'::jsonb)
returns public.complaints
language plpgsql security definer set search_path = public, auth as $$
declare
  actor public.profiles;
  complaint public.complaints;
  updated public.complaints;
  inspection_id uuid;
  reason_value text := nullif(trim(p_payload->>'reason'), '');
  remarks_value text := nullif(trim(p_payload->>'remarks'), '');
  target_id uuid := nullif(p_payload->>'assigned_officer_id', '')::uuid;
  inspection_date_value date := nullif(p_payload->>'inspection_date', '')::date;
  observations_value text := nullif(trim(p_payload->>'observations'), '');
  corrective_action_value text := nullif(trim(p_payload->>'corrective_action'), '');
  evidence_value text := nullif(trim(p_payload->>'resolution_evidence'), '');
  submission_remarks_value text := nullif(trim(p_payload->>'submission_remarks'), '');
begin
  select * into actor from public.workflow_actor();
  if actor.id is null then perform public.workflow_error('UNAUTHORIZED', 'An active authenticated officer is required.'); end if;
  if p_complaint_id is null or p_expected_version is null or p_expected_version < 1 then perform public.workflow_error('VALIDATION', 'Complaint and expected version are required.'); end if;
  select * into complaint from public.complaints where id = p_complaint_id for update;
  if complaint.id is null then perform public.workflow_error('NOT_FOUND', 'Complaint was not found.'); end if;
  if complaint.version <> p_expected_version then perform public.workflow_error('CONFLICT', 'The complaint changed. Refresh before trying again.'); end if;
  if complaint.current_state in ('RESOLVED', 'REJECTED') then perform public.workflow_error('INVALID_STATE', 'Terminal complaints cannot be changed.'); end if;

  if p_action = 'START_SCRUTINY' then
    if actor.role <> 'RECEIVING_OFFICER' or complaint.current_state <> 'RECEIVED' then perform public.workflow_error('FORBIDDEN', 'Scrutiny cannot be started by this officer or from this stage.'); end if;
    update public.complaints set current_state = 'SCRUTINY', scrutiny_remarks = remarks_value, version = version + 1 where id = complaint.id returning * into updated;
    insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, reason) values (complaint.id, actor.id, 'OFFICER', 'SCRUTINY_STARTED', complaint.current_state, updated.current_state, remarks_value);
  elsif p_action = 'FORWARD_TO_FIELD' then
    if actor.role <> 'RECEIVING_OFFICER' or complaint.current_state <> 'SCRUTINY' then perform public.workflow_error('FORBIDDEN', 'Only receiving officers can forward a complaint from scrutiny.'); end if;
    if complaint.scrutiny_remarks is null or char_length(trim(complaint.scrutiny_remarks)) = 0 then perform public.workflow_error('VALIDATION', 'Scrutiny remarks are required.'); end if;
    if target_id is null or not exists (select 1 from public.profiles where id = target_id and role = 'FIELD_OFFICER' and is_active) then perform public.workflow_error('VALIDATION', 'An active field officer must be assigned.'); end if;
    update public.complaints set assigned_officer_id = target_id, current_state = 'FIELD_VERIFICATION', return_reason = null, version = version + 1 where id = complaint.id returning * into updated;
    insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, reason, metadata) values (complaint.id, actor.id, 'OFFICER', 'COMPLAINT_ASSIGNED', complaint.current_state, updated.current_state, complaint.scrutiny_remarks, jsonb_build_object('assigned_officer_id', target_id));
  elsif p_action = 'SUBMIT_INSPECTION' then
    if actor.role <> 'FIELD_OFFICER' or complaint.current_state <> 'FIELD_VERIFICATION' or complaint.assigned_officer_id <> actor.id then perform public.workflow_error('FORBIDDEN', 'Only the assigned field officer can submit an inspection.'); end if;
    if inspection_date_value is null or observations_value is null or corrective_action_value is null or evidence_value is null then perform public.workflow_error('VALIDATION', 'Inspection date, observations, corrective action and evidence are required.'); end if;
    insert into public.field_inspections (complaint_id, officer_id, inspection_date, observations, corrective_action, resolution_evidence, submission_remarks) values (complaint.id, actor.id, inspection_date_value, observations_value, corrective_action_value, evidence_value, submission_remarks_value) returning id into inspection_id;
    update public.complaints set current_state = 'FINAL_REVIEW', return_reason = null, version = version + 1 where id = complaint.id returning * into updated;
    insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, reason, metadata) values (complaint.id, actor.id, 'OFFICER', 'INSPECTION_SUBMITTED', complaint.current_state, updated.current_state, submission_remarks_value, jsonb_build_object('inspection_id', inspection_id));
  elsif p_action = 'RETURN_TO_SCRUTINY' then
    if actor.role <> 'FIELD_OFFICER' or complaint.current_state <> 'FIELD_VERIFICATION' or complaint.assigned_officer_id <> actor.id then perform public.workflow_error('FORBIDDEN', 'Only the assigned field officer can return this complaint.'); end if;
    if reason_value is null then perform public.workflow_error('VALIDATION', 'A return reason is required.'); end if;
    update public.complaints set current_state = 'SCRUTINY', assigned_officer_id = null, return_reason = reason_value, version = version + 1 where id = complaint.id returning * into updated;
    insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, reason, metadata) values (complaint.id, actor.id, 'OFFICER', 'RETURNED_TO_SCRUTINY', complaint.current_state, updated.current_state, reason_value, jsonb_build_object('assignment_cleared', true));
  elsif p_action = 'APPROVE' then
    if actor.role <> 'REVIEWING_OFFICER' or complaint.current_state <> 'FINAL_REVIEW' then perform public.workflow_error('FORBIDDEN', 'Only reviewing officers can approve final review complaints.'); end if;
    if remarks_value is null then perform public.workflow_error('VALIDATION', 'Decision remarks are required.'); end if;
    if not exists (select 1 from public.field_inspections where complaint_id = complaint.id and corrective_action is not null and resolution_evidence is not null) then perform public.workflow_error('VALIDATION', 'A complete inspection is required before approval.'); end if;
    update public.complaints set current_state = 'RESOLVED', decision_remarks = remarks_value, decision_actor_id = actor.id, decision_at = timezone('utc', now()), resolved_at = timezone('utc', now()), version = version + 1 where id = complaint.id returning * into updated;
    insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, reason) values (complaint.id, actor.id, 'OFFICER', 'COMPLAINT_APPROVED', complaint.current_state, updated.current_state, remarks_value);
  elsif p_action = 'REJECT' then
    if actor.role <> 'REVIEWING_OFFICER' or complaint.current_state <> 'FINAL_REVIEW' then perform public.workflow_error('FORBIDDEN', 'Only reviewing officers can reject final review complaints.'); end if;
    if reason_value is null then perform public.workflow_error('VALIDATION', 'A rejection reason is required.'); end if;
    update public.complaints set current_state = 'REJECTED', decision_remarks = reason_value, decision_actor_id = actor.id, decision_at = timezone('utc', now()), version = version + 1 where id = complaint.id returning * into updated;
    insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, reason) values (complaint.id, actor.id, 'OFFICER', 'COMPLAINT_REJECTED', complaint.current_state, updated.current_state, reason_value);
  elsif p_action = 'RETURN_TO_FIELD' then
    if actor.role <> 'REVIEWING_OFFICER' or complaint.current_state <> 'FINAL_REVIEW' then perform public.workflow_error('FORBIDDEN', 'Only reviewing officers can return a complaint to field verification.'); end if;
    if reason_value is null or complaint.assigned_officer_id is null then perform public.workflow_error('VALIDATION', 'A return reason and assigned field officer are required.'); end if;
    update public.complaints set current_state = 'FIELD_VERIFICATION', return_reason = reason_value, decision_remarks = null, version = version + 1 where id = complaint.id returning * into updated;
    insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, reason) values (complaint.id, actor.id, 'OFFICER', 'RETURNED_TO_FIELD', complaint.current_state, updated.current_state, reason_value);
  else
    perform public.workflow_error('VALIDATION', 'Unsupported workflow action.');
  end if;
  return updated;
end;
$$;

revoke all on function public.workflow_actor() from public;
revoke all on function public.workflow_error(text, text) from public;
revoke all on function public.create_complaint(jsonb) from public;
revoke all on function public.workflow_transition(uuid, integer, text, jsonb) from public;
grant execute on function public.create_complaint(jsonb) to authenticated;
grant execute on function public.workflow_transition(uuid, integer, text, jsonb) to authenticated;
