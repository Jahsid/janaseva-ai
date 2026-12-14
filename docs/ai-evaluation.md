# AI evaluation

The Phase 5 unit fixture set covers 12 synthetic properties: complete shortage, leakage, missing location, unknown households, urgent disruption, ambiguous category, inspection without observations, inspection without corrective action, missing resolution evidence, contradictory reports, returned complaint and prompt injection. Tests assert schema validity, bounded/minimized context, stage authorization, safe prompt boundaries and human-only workflow mutation. Exact prose is not asserted.

## Phase 7 live evaluation record

Live application requests completed: 0. A provider-only structured-output request passed for `gemini-2.5-flash`; no complaint-context application request was counted because the local SSR-cookie route attempt returned 401. Structured-output success rate for the provider smoke check: 1/1; missing-information accuracy, grounding, Malayalam quality, checklist relevance, evidence-assessment usefulness, unsupported claims and latency for application cases: NOT MEASURED. The 12-case fixture file is a rubric, not fabricated model output.

For a configured run, score each case as pass/fail against its expected properties, have a Malayalam-capable reviewer assess grounding and usefulness, record provider latency and token metadata, and report unsupported claims separately from schema validity. Do not use exact-sentence matching.
