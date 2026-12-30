# revenue-growth-toolkit Specification

## Purpose
One paid-growth toolkit for a startup: AAARRR strategy/orchestration (funnel + flywheel) over
multi-network paid-media execution, with PostHog (self-hosted) as the analytics/dashboard
layer and pure-Python derived metrics. The ads MCP (`social-media-ads-mcp`, in shared/) is the
single execution surface; its Meta adapter uses the official Ads CLI.

## Requirements
### Requirement: Single revenue-growth toolkit

The system SHALL expose one `revenue-growth-toolkit` that merges the capabilities of
`aaarrr-flywheel-toolkit` and `media-buyer-toolkit` (skills, commands, agents, workflows,
funnels, templates, references, scripts). The two predecessor toolkits SHALL NOT remain as
separate marketplace entries.

#### Scenario: Install one toolkit

- **WHEN** a user installs the revenue-growth toolkit
- **THEN** they get both the AAARRR strategy layer and the paid-media execution layer from one
  plugin, and the two legacy toolkits are absent from the marketplace.
### Requirement: Ad execution via the shared MCP consuming the Meta Ads CLI

The system SHALL execute paid-media operations through the shared `social-media-ads-mcp` MCP
(ViteMCP stateless). For Meta, the adapter SHALL invoke the official **Ads CLI**
(`meta ads <resource> <action>`) rather than issuing raw Graph API HTTP requests.

#### Scenario: Meta campaign creation via Ads CLI

- **WHEN** the MCP `create_campaign` tool targets `network: meta`
- **THEN** the adapter runs `meta ads campaign create ...` (Ads CLI) and maps the result to the
  normalized contract; no raw Graph API HTTP request is issued for Meta.
- **THEN** the result is marked draft/paused (drafts-first) and gated by `apply: true`.

#### Scenario: Other networks keep official SDKs

- **WHEN** a tool targets TikTok, LinkedIn, Google, YouTube, or Spotify
- **THEN** the corresponding adapter uses that network's official SDK/API (no Ads CLI equivalent).
### Requirement: Derived metrics in Python

The system SHALL compute LTV:CAC, referral K-factor, churn, and cohort analysis with Python
scripts (`ltv_cac_calculator.py`, `referral_tracker.py`, `churn_detector.py`,
`cohort_analysis.py`). The legacy TypeScript calculators and `lib/graph-api.ts` SHALL be removed.

#### Scenario: Unit economics report

- **WHEN** an agent requests unit economics
- **THEN** it runs `python3 scripts/ltv_cac_calculator.py --input <data>` and receives
  LTV (gross-margin), CAC blended/paid, payback, and LTV:CAC ratio.
### Requirement: PostHog self-hosted analytics + MCP

The system SHALL provide a PostHog self-hosted (Podman) instance as the analytics/dashboard
layer (funnels, retention, insights) and register its MCP for agent access.

#### Scenario: PostHog boot and MCP connection

- **WHEN** a developer starts the local PostHog container (Podman)
- **THEN** the PostHog MCP is reachable and registered in OpenCode config so agents can query
  funnels/retention/insights.

#### Scenario: No hand-rolled dashboard snapshot

- **WHEN** a user wants a funnel/retention dashboard
- **THEN** the agent queries PostHog (its MCP/API) instead of a bespoke snapshot script.
### Requirement: Funnel map before modeling or measuring

The toolkit SHALL provide `funnel-map-journey`, which produces a funnel map with stages, nodes, branches, and an expected conversion range per edge, as a table and a Mermaid diagram. Every number SHALL carry a source tag (`observed`, `benchmark`, or `assumed`).

#### Scenario: Map a funnel with branches

- **GIVEN** a funnel with an email reminder branch
- **WHEN** the skill builds the map
- **THEN** each branch edge has a condition and a range with its source, and the branch probabilities out of a node sum to at most 100%
### Requirement: Economics before spend

The toolkit SHALL provide `funnel-model-economics`, which turns a map into revenue, gross profit, ROAS, CAC, payback, and break-even, and compares scenarios side by side. It SHALL label results as projections, never measurements.

#### Scenario: Compare two scenarios

- **GIVEN** a base scenario and one variant with a lower offer conversion
- **WHEN** the model runs
- **THEN** both appear in one comparison table with the break-even buyers for each
### Requirement: Real drop-off ranked by lost value

The toolkit SHALL provide `funnel-analyze-dropoff`, which computes per-step conversion from `ga4-report-analytics` or PostHog data, ranks bottlenecks by lost downstream value, and reports `n` beside every rate.

#### Scenario: A step below its expected range

- **GIVEN** a step with 4,000 entered and 800 converted against an expected 20–40%
- **WHEN** the analysis runs
- **THEN** the step is flagged below, ranked by lost value, and gets diagnostic questions
### Requirement: Sequences tied to the map

The toolkit SHALL provide `funnel-design-sequences`, which designs email and SMS sequences per map branch with trigger, cadence, copy outline, suppression rules, and one KPI per message.

#### Scenario: Buyer leaves the launch sequence

- **GIVEN** a launch sequence and a purchase event
- **WHEN** the sequence is designed
- **THEN** a suppression rule stops the remaining launch messages for that buyer
