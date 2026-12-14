# Workflow design

AI assistance is read/assist only: it does not increment complaint version, transition states, change priority or submit inspections. Recommendations retain the source complaint version and become stale after changes.

```text
RECEIVED → SCRUTINY → FIELD_VERIFICATION → FINAL_REVIEW
                                      ├→ RESOLVED
                                      ├→ REJECTED
                                      └→ FIELD_VERIFICATION (return)
FIELD_VERIFICATION → SCRUTINY (additional information)
```

Only server-side transition commands can change state. Phase 2 implements `create_complaint` and `workflow_transition` PostgreSQL functions. Receiving officers can scrutinize and assign; field officers can submit inspection results; reviewing officers can approve, reject or return. A return requires a reason; rejection requires a reason; final decisions require remarks and complete evidence. RESOLVED and REJECTED are terminal. A field return to scrutiny clears the active assignment so receiving officers can correct and reassign. A reviewing return to field preserves the assignment. A stale version causes a conflict requiring refresh.

All complaint updates, inspection inserts and audit-event inserts occur within the same security-definer database function transaction. The actor is always derived from `auth.uid()` and checked against an active `profiles` row. Application users have no direct mutation policies.

Phase 3 recalculates effective priority on bounded server-side retrieval using the deterministic rules in `docs/priority-engine.md`. These weights and thresholds are demonstration policies, not verified KWA policy. Terminal complaints retain historical priority but are excluded from pending queues.
