# AI assistance design

## Phase 5 implementation

Uses `@google/genai` through a server-only adapter with `scrutiny-v1`, `inspection-checklist-v1`, `inspection-report-v1` and `final-review-v1`. Prompts delimit case text as untrusted data. Output is bounded and Zod-validated before the restricted logging function writes a versioned recommendation and timeline event. Prompt injection cannot be eliminated through prompting alone; the model has no tools or mutation capability.

Gemini will be called through one server-only service with request timeout, bounded input, redaction of unnecessary PII, structured JSON output and Zod validation. Complaint text is untrusted data: prompts will delimit it as content, instruct the model not to follow embedded instructions, and prohibit tools or external actions.

| Stage | Suggestion | Human control |
|---|---|---|
| Scrutiny | summary, missing fields, category and priority recommendation with reasons | officer edits/accepts; officer confirms category and priority |
| Field verification | checklist, observation summary, draft report | field officer verifies observations and submits |
| Final review | evidence completeness, inconsistencies, draft remarks | reviewing officer decides approve/reject/return |

Every output is labelled AI suggestion versus verified fact and logged with stage, model, latency, prompt version, validation status and actor. Timeout, quota, schema or provider errors fall back to manual workflow. Gemini never transitions, approves or rejects an application.
