# Proposal — Costa Rica accounting advisory skills

**Change:** `2026-12-22-accounting-cr-skills`
**Domain:** `toolkit:business-ops-toolkit`

## Why

The owner runs several ventures and also bills as a freelancer in Costa Rica.
The tax bundle "Mapa Tributario 2027" (edition 2026-11-25, 8 PDFs) holds the
official 2026 tables and the 2027 calendar, but nothing in the repo turns it
into an advisory capability. Today each question restarts from a PDF.

## What we will build

Five skills in `business-ops-toolkit`, each a thin `SKILL.md` shim plus a
protocol:

1. `tax-orient-cr-regime`: which Renta form and regime fits; freelancer vs
   company comparison.
2. `tax-plan-cr-calendar`: the 2027 obligation calendar, the mailbox routine,
   and the monthly checklist.
3. `tax-compute-cr`: the official 2026 bracket tables and IVA arithmetic, step
   by step, with worked examples.
4. `tax-advise-entrepreneur-cr`: multi-venture structure options, quantified.
5. `tax-advise-freelancer-cr`: registration, reserves, routine, and costly
   mistakes.

Every protocol states the bundle edition, cites its section, and keeps the
bundle's disclaimer: independent material, not official, not tax advice; a
contador signs off.

## Success criteria

- [ ] The five skills are cataloged and pass the SSS and prose gates.
- [ ] Every number is traceable to the bundle edition 2026-11-25.
- [ ] The 2026 bracket tables appear once (in `tax-compute-cr`) and the other
      skills reference it.
- [ ] A dogfood with hledger independently recomputes the worked examples.

## Out of scope

- Professional sign-off or filing to Hacienda.
- Live TRIBU-CR or Buzón integration.
- Non-Costa Rica tax systems.
