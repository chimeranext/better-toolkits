# Proposal — funnel mapping skills in revenue-growth-toolkit

**Change:** `2026-12-22-funnel-mapping-skills`
**Domain:** `toolkit:revenue-growth-toolkit`

## Why

The revenue-growth toolkit covers acquisition channels, ads, landing pages, and
attribution reads, but not the funnel itself: no way to map the journey, model
its economics before spending, analyze where it drops, or design the sequences
that hang from it. The funnel layer is the missing connective tissue.

Sources captured 2026-12-22: Venture Harbour (7 funnel mapping tools),
Growth-onomics (9 tools), Funnel Secrets (4 tools), and a Geru walkthrough
video read with `yt-dlp` subtitles. The shared method: map every stage and
branch with expected conversion, simulate profitability before spending, then
measure real drop-off per step.

## What we will build

Four skills in `revenue-growth-toolkit`:

1. `funnel-map-journey`: stages, nodes, branches, expected conversion; table plus
   Mermaid. No credentials.
2. `funnel-model-economics`: simulate traffic, per-step CVR, AOV, upsell, margin,
   and spend into revenue, profit, break-even, ROAS, CAC, and payback; compare
   scenarios side by side.
3. `funnel-analyze-dropoff`: real per-step conversion from
   `ga4-report-analytics` or PostHog, bottlenecks ranked by lost value, and the
   diagnostic questions per step.
4. `funnel-design-sequences`: email/SMS sequences per branch with triggers,
   cadence, copy outlines, suppressions, and one KPI per message.

Each skill is a thin `SKILL.md` shim plus a protocol under
`references/<skill>/protocol.md` (SSS).

## Success criteria

- [ ] The four skills exist, are cataloged, and pass the SSS and prose gates.
- [ ] Each protocol has inputs, method, output template, quality rules, and a
      worked example.
- [ ] `funnel-analyze-dropoff` names the existing data skills it consumes.
- [ ] No credential is required for `funnel-map-journey`.

## Out of scope

- Running live connectors or smokes (no accounts here).
- The `landing-page-design` ownership move (separate change).
