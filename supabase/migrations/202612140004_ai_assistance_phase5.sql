alter table public.ai_assistance_logs add column if not exists complaint_version integer not null default 1, add column if not exists assistance_operation text not null default 'SCRUTINY', add column if not exists usage_metadata jsonb;
alter table public.ai_assistance_logs drop constraint if exists ai_assistance_logs_operation_check;
alter table public.ai_assistance_logs add constraint ai_assistance_logs_operation_check check (assistance_operation in ('SCRUTINY', 'INSPECTION_CHECKLIST', 'INSPECTION_REPORT', 'FINAL_REVIEW'));
alter table public.workflow_events drop constraint if exists workflow_events_event_type_check;
alter table public.workflow_events add constraint workflow_events_event_type_check check (event_type in ('COMPLAINT_CREATED','SCRUTINY_STARTED','COMPLAINT_ASSIGNED','INSPECTION_SUBMITTED','RETURNED_TO_SCRUTINY','RETURNED_TO_FIELD','COMPLAINT_APPROVED','COMPLAINT_REJECTED','PRIORITY_OVERRIDDEN','PRIORITY_OVERRIDE_REMOVED','AI_ASSISTANCE_GENERATED','AI_ASSISTANCE_FAILED','CREATED','ASSIGNED','PRIORITY_CHANGED','TRANSITIONED','INSPECTION_SUBMITTED_LEGACY','APPROVED','REJECTED','RETURNED','RESUBMITTED'));
create or replace function public.record_ai_assistance(p_complaint_id uuid, p_complaint_version integer, p_workflow_stage text, p_operation text, p_model text, p_prompt_version text, p_recommendation jsonb, p_latency_ms integer, p_status text, p_usage jsonb default null) returns public.ai_assistance_logs language plpgsql security definer set search_path = public, auth as $$
declare actor public.profiles; complaint public.complaints; saved public.ai_assistance_logs;
begin
 select * into actor from public.workflow_actor(); if actor.id is null then raise exception 'UNAUTHORIZED: active officer required'; end if;
 select * into complaint from public.complaints where id = p_complaint_id; if complaint.id is null then raise exception 'NOT_FOUND: complaint not found'; end if;
 if p_complaint_version <> complaint.version then raise exception 'CONFLICT: complaint changed'; end if;
 if p_status <> 'SUCCEEDED' then raise exception 'VALIDATION: only validated results may be logged'; end if;
 if not ((actor.role = 'RECEIVING_OFFICER' and p_operation = 'SCRUTINY' and complaint.current_state in ('RECEIVED','SCRUTINY')) or (actor.role = 'FIELD_OFFICER' and complaint.current_state = 'FIELD_VERIFICATION' and complaint.assigned_officer_id = actor.id and p_operation in ('INSPECTION_CHECKLIST','INSPECTION_REPORT')) or (actor.role = 'REVIEWING_OFFICER' and complaint.current_state = 'FINAL_REVIEW' and p_operation = 'FINAL_REVIEW')) then raise exception 'FORBIDDEN: assistance is not authorized'; end if;
 insert into public.ai_assistance_logs (complaint_id, requested_by, workflow_stage, assistance_operation, complaint_version, model, prompt_version, recommendation, latency_ms, status, usage_metadata) values (complaint.id, actor.id, p_workflow_stage, p_operation, complaint.version, left(trim(p_model),120), left(trim(p_prompt_version),80), p_recommendation, p_latency_ms, p_status, p_usage) returning * into saved;
 insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, metadata) values (complaint.id, actor.id, 'OFFICER', 'AI_ASSISTANCE_GENERATED', complaint.current_state, complaint.current_state, jsonb_build_object('assistance_log_id', saved.id, 'operation', p_operation, 'model', left(trim(p_model),120), 'prompt_version', left(trim(p_prompt_version),80), 'complaint_version', complaint.version));
 return saved;
end; $$;
revoke all on function public.record_ai_assistance(uuid, integer, text, text, text, text, jsonb, integer, text, jsonb) from public;
grant execute on function public.record_ai_assistance(uuid, integer, text, text, text, text, jsonb, integer, text, jsonb) to authenticated;
