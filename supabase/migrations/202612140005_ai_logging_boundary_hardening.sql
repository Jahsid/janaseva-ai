revoke all on function public.record_ai_assistance(uuid, integer, text, text, text, text, jsonb, integer, text, jsonb) from public, anon, authenticated;
drop function if exists public.record_ai_assistance(uuid, integer, text, text, text, text, jsonb, integer, text, jsonb);

create or replace function public.record_ai_assistance(p_complaint_id uuid, p_requested_by uuid, p_complaint_version integer, p_workflow_stage text, p_operation text, p_model text, p_prompt_version text, p_recommendation jsonb, p_latency_ms integer, p_status text, p_usage jsonb default null) returns public.ai_assistance_logs language plpgsql security definer set search_path = public, auth as $$
declare actor public.profiles; complaint public.complaints; saved public.ai_assistance_logs; expected_stage text;
begin
 select * into actor from public.profiles where id = p_requested_by and is_active = true; if actor.id is null then raise exception 'UNAUTHORIZED: active officer required'; end if;
 select * into complaint from public.complaints where id = p_complaint_id; if complaint.id is null then raise exception 'NOT_FOUND: complaint not found'; end if;
 if p_complaint_version <> complaint.version then raise exception 'CONFLICT: complaint changed'; end if;
 if p_status <> 'SUCCEEDED' then raise exception 'VALIDATION: only validated results may be logged'; end if;
 if not ((actor.role = 'RECEIVING_OFFICER' and p_operation = 'SCRUTINY' and complaint.current_state in ('RECEIVED','SCRUTINY')) or (actor.role = 'FIELD_OFFICER' and complaint.current_state = 'FIELD_VERIFICATION' and complaint.assigned_officer_id = actor.id and p_operation in ('INSPECTION_CHECKLIST','INSPECTION_REPORT')) or (actor.role = 'REVIEWING_OFFICER' and complaint.current_state = 'FINAL_REVIEW' and p_operation = 'FINAL_REVIEW')) then raise exception 'FORBIDDEN: assistance is not authorized'; end if;
 expected_stage := case when complaint.current_state = 'RECEIVED' then 'SCRUTINY' else complaint.current_state::text end;
 if p_workflow_stage is null or p_workflow_stage <> expected_stage then raise exception 'VALIDATION: workflow stage mismatch'; end if;
 insert into public.ai_assistance_logs (complaint_id, requested_by, workflow_stage, assistance_operation, complaint_version, model, prompt_version, recommendation, latency_ms, status, usage_metadata) values (complaint.id, actor.id, p_workflow_stage, p_operation, complaint.version, left(trim(p_model),120), left(trim(p_prompt_version),80), p_recommendation, p_latency_ms, p_status, p_usage) returning * into saved;
 insert into public.workflow_events (complaint_id, actor_id, actor_type, event_type, previous_state, new_state, metadata) values (complaint.id, actor.id, 'OFFICER', 'AI_ASSISTANCE_GENERATED', complaint.current_state, complaint.current_state, jsonb_build_object('assistance_log_id', saved.id, 'operation', p_operation, 'model', left(trim(p_model),120), 'prompt_version', left(trim(p_prompt_version),80), 'complaint_version', complaint.version));
 return saved;
end; $$;
revoke all on function public.record_ai_assistance(uuid, uuid, integer, text, text, text, text, jsonb, integer, text, jsonb) from public, anon, authenticated;
grant execute on function public.record_ai_assistance(uuid, uuid, integer, text, text, text, text, jsonb, integer, text, jsonb) to service_role;
