# Architecture decisions

Phase 5 uses one server-only Gemini adapter with fixed stage prompts; no generic chatbot, RAG, agents or autonomous decisions. Only validated recommendations are persisted.

- **ADR-001:** Use Next.js App Router and a modular monolith to keep deployment and ownership simple.
- **ADR-002:** Use Supabase Auth rather than custom password storage; publishable client key only in browser, privileged access only on the server if later required.
- **ADR-003:** Keep Malayalam as default with type-safe dictionaries and English as a secondary locale.
- **ADR-004:** Treat AI as an explainable, editable recommendation layer. Human officers remain accountable for every decision.
- **ADR-005:** Use synthetic data for demonstrations and defer production migrations until schema/RLS review.
- **ADR-006:** Implement complaint mutations as security-definer PostgreSQL functions so state changes, inspection inserts and audit events share one transaction.
- **ADR-007:** A field return to scrutiny clears the active field assignment; a reviewing return to field preserves it for resubmission.
- **ADR-008:** Use a responsive server-backed shell with Malayalam-first content, mobile complaint cards and no new charting/UI dependency.
- **ADR-009:** Keep AI assistance contextual and human-controlled: generated recommendations are editable, copyable and apply only to existing form fields; no AI action submits a workflow transition.
