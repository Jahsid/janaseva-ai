# Priority engine

Janaseva AI uses a deterministic prototype priority model. These weights, thresholds and deadline bands are demonstration policies, not verified Kerala Water Authority policy.

| Factor | Rule | Maximum |
|---|---|---:|
| Severity | severity 1–5 normalized linearly to `(severity - 1) / 4 * 35` | 35 |
| Deadline | overdue 30; ≤24h 25; ≤48h 20; ≤72h 15; ≤7 days 5; later/missing 0 | 30 |
| Waiting | <1 day 5; 1–<3 days 10; 3–<7 days 15; ≥7 days 20 | 20 |
| Households | 0: 0; 1–4: 3; 5–19: 6; 20–49: 9; 50–99: 12; ≥100: 15 | 15 |

Scores are classified as LOW 0–24, MEDIUM 25–49, HIGH 50–74 and URGENT 75–100. The evaluation timestamp is supplied by the server, not the browser. Missing due dates produce a warning and zero deadline points. Unknown household counts are represented by `households_affected_known = false`, produce a warning and zero household points; this is distinct from a known zero count.

Effective priority is recalculated during bounded server-side retrieval (maximum 500 RLS-authorized rows) using one shared TypeScript scoring function. Resolved and rejected complaints retain their historical fields but are excluded from pending queues.

Stable ordering is: effective level, score descending, earliest due date with missing dates last, oldest creation time, then complaint ID. Receiving officers can override only during `RECEIVED` or `SCRUTINY`, with a reason. The override level and score are stored separately from the calculated persisted fields; setting/removing it is an atomic database function and audit event. Override scores use LOW 12, MEDIUM 37, HIGH 62 and URGENT 87 as representative points within each band.
