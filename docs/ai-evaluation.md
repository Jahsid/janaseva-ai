# AI evaluation

The repository contains 12 synthetic fixtures covering complete and incomplete water complaints, missing evidence, contradictory reports, returned cases and prompt injection. Tests assert schema validity, bounded context, authorization, safe prompt boundaries and human-only workflow mutation; they do not compare exact prose.

## Verified live results

- Model: `gemini-2.5-flash`
- Persisted live AI requests: 4
- Average recorded latency: approximately 4.292 seconds
- Scrutiny assistance: verified
- Final-review assistance: verified
- Field-stage assistance: pending last confirmation
- Structured output and AI-log persistence: verified for the recorded requests

Malayalam quality, grounding and usefulness were reviewed qualitatively for the confirmed stages. No workload-reduction or production accuracy claim is made. Run the fixture set only with synthetic data and record sample size, latency, usage metadata and reviewer assessment separately.
