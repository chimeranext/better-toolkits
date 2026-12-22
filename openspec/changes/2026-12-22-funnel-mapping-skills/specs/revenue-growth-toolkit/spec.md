# revenue-growth-toolkit Specification

## ADDED Requirements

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
