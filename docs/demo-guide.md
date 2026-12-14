# Reviewer demonstration guide

The demonstration requires a configured Supabase project, applied migrations, provisioned synthetic users and a configured Gemini key. Use the three synthetic accounts from `scripts/provision-demo-accounts.mjs`; retrieve the password from the private local setup, never from Git.

1. Sign in as `receiving@janaseva.example`, create/open a water-shortage complaint, generate scrutiny assistance, edit the remarks and assign the field officer.
2. Sign in as `field@janaseva.example`, open the assigned complaint, generate inspection assistance, enter synthetic observations/corrective action/evidence and submit.
3. Sign in as `review@janaseva.example`, generate final-review assistance, edit remarks and independently approve, reject or return.
4. Inspect the complaint timeline to distinguish AI assistance events from officer workflow decisions.

This guide is not a credential store and does not claim that a live demonstration environment is currently available.
