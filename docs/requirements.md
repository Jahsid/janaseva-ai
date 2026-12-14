# Requirements baseline

## Objective

Support KWA-oriented officers processing synthetic drinking-water shortage and water leakage complaints through initial scrutiny, field verification and final review.

## Roles

`RECEIVING_OFFICER` reviews and assigns; `FIELD_OFFICER` records inspections; `REVIEWING_OFFICER` makes final approve, reject or return decisions. Authentication is officer-only; public registration is out of scope for the MVP.

## MVP screens

Login, dashboard, complaint list, complaint workspace and activity history. Malayalam is the default; English is secondary. AI recommendations are editable and visibly separate from verified facts.

## Non-negotiables

Server-side authorization, validated state transitions, atomic workflow/audit writes, append-only events, no autonomous decision-making, synthetic demo data, and no claim of official government status.
