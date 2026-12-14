# Database design

Phase 5 migration `202612140004_ai_assistance_phase5.sql` adds complaint-versioned operation and usage metadata. Corrective migration `202612140005_ai_logging_boundary_hardening.sql` restricts the AI logging function to the server-side service role and atomically writes validated AI assistance plus an `AI_ASSISTANCE_GENERATED` timeline event.

Phase 1 implements `202612140001_phase1_foundation.sql`; Phase 2 adds workflow fields/functions in `202612140002_workflow_engine.sql`; Phase 3 adds priority override fields/functions in `202612140003_priority_engine.sql`. No production or unrelated database was migrated.

```mermaid
erDiagram
  profiles ||--o{ complaints : creates
  profiles ||--o{ complaints : assigned
  profiles ||--o{ field_inspections : performs
  complaints ||--o{ field_inspections : has
  complaints ||--o{ workflow_events : records
  complaints ||--o{ ai_assistance_logs : receives
  profiles { uuid id PK string full_name string role string office_name boolean is_active }
  complaints { uuid id PK string reference_number string category string current_state numeric priority_score string priority_override_level numeric priority_override_score boolean households_affected_known uuid assigned_officer_id uuid created_by int version string scrutiny_remarks string decision_remarks string return_reason uuid priority_override_actor_id timestamptz priority_override_at }
  field_inspections { uuid id PK uuid complaint_id string observations string corrective_action string resolution_evidence string submission_remarks }
  workflow_events { uuid id PK uuid complaint_id uuid actor_id string event_type string previous_state string new_state timestamptz created_at }
  ai_assistance_logs { uuid id PK uuid complaint_id uuid requested_by string stage string operation int complaint_version string model string prompt_version jsonb recommendation jsonb usage_metadata }
```

UUID primary keys, foreign keys, check constraints, updated-at triggers and indexes are implemented. The Phase 2 migration adds scrutiny, decision, return and inspection-submission fields. Profiles reference `auth.users`; no password is stored by the application. RLS limits records by role and assignment. `create_complaint` and `workflow_transition` are restricted security-definer functions that perform actor checks, row locking, expected-version validation, business validation, updates and audit writes atomically.
