# Futurecasting protocol

Version 1.0. Date: 2026-12-22.

This protocol is the source of truth for the `futurecasting` skill.
`shared/skills/futurecasting/SKILL.md` is a shim that points here.

## Purpose

Futurecasting finds the futures that a venture, a product, or a studio
portfolio must prepare for. It does not predict one future.
It makes a structured set of scenarios, tests them, and converts them
into capability gaps (skills and toolkits) and watch indicators.

The method combines futures thinking with design thinking
(Roumiantseva 2016; IDEO U "How to Think Like a Futurist"; 3vectores
Futures Design Thinking) and uses falsifiable forecast questions
(Metaculus FutureEval model).

## Inputs

Required:

- Subject: the venture, the product, or the portfolio.
- Horizon: the end year. The default is 5-15 years from now.
  Near-futuring starts just beyond the current strategy horizon.
- Decision: the decision that the futurecast must inform.
  Write it in one sentence.
- Context: strategy documents, interviews, market data, and web access.

Optional:

- A prior `futurecast.md`.
- Constraints: budget, team size, geography.
- A list of sources that the user trusts.

## Outputs

- `futurecast.md`: the main artifact. The template is in Step 7.
- Forecast questions: one per key uncertainty (section 8 of the file).
- A ranked capability-gap list (section 7 of the file).

## Quality rules

- Tag every scan entry with a confidence and a source.
- Never assert the content of a source that you could not read.
  Record it as a gap.
- Keep divergence separate from convergence.
- Make every indicator falsifiable: resolution date and resolution criteria.
- No secrets in the output.

## Confidence scale

| Tag | Definition |
|-----|------------|
| High | Two or more independent sources agree, or one primary source has data. |
| Medium | One credible source supports the entry. |
| Low | Weak signal: one anecdote, or an inference from another entry. |

An entry with no source is an assumption. Put assumptions in the cone
(Step 2), not in the scan.

## The method

Run the seven steps in order. Go back to Step 1 when Step 6 finds a
question that needs a new signal.

### Step 1: Horizon scan

**Input:** context sources.
**Output:** a scan table with signals, trends, drivers, and uncertainties.

Procedure:

1. Read the context sources. Note each fact that could change the future.
2. Classify each entry:
   - **Signal**: a small, early sign of change at the edge of culture,
     technology, or business. Form: "X happens in one place."
   - **Trend**: a pattern with momentum. Form: "X grows in many places."
   - **Driver**: a large force that explains the change. Use the STEEP
     groups: Social, Technological, Economic, Environmental, Political.
   - **Uncertainty**: a driver whose direction, speed, or size is unknown.
3. Give each entry an ID (S1, T1, D1, U1), a one-line description,
   a confidence tag, and a source.
4. Look 10-15 years back for each driver. Trace its trajectory.
   This is "Looking Back to Look Forward" (Roumiantseva).
5. If a source is unreachable, list it under "Sources not read".
   Do not fill the gap with guesses.

Rules:

- A trend needs at least two data points.
- A driver explains at least one signal or trend.
- An uncertainty is a driver that can go two ways.
- Start from trends when trend reports are available, then look for signals:
  a signal is an N of 1 on the periphery, and if it is not on the periphery it
  is a trend (IDEO webinar, Jennifer Low).

### Step 2: Cone of plausibility

**Input:** the scan table.
**Output:** four layers, each with a statement and the assumptions that
separate it from the previous layer.

Procedure:

1. Write the cone from the widest layer to the narrowest:
   - **Possible**: not excluded by physics, law, or known facts.
   - **Plausible**: possible, and consistent with the current trends.
   - **Probable**: plausible, and has evidence or momentum.
   - **Preferable**: what the subject wants. This layer is normative.
     It comes from values and strategy, not from evidence.
2. For each layer, write one sentence and the assumptions that separate
   it from the layer above.
3. Mark each assumption as "evidence-backed" or "open".

Rules:

- The probable layer is the least creative. Do not hide a wish in it.
- The preferable layer can disagree with the probable layer.
  If it does, note the gap. The gap is a strategy input.
- The cone shows the range, not four scenarios. The scenarios come
  from Step 3.

### Step 3: Scenario axes

**Input:** the drivers and uncertainties from Step 1.
**Output:** a named 2x2 with four narratives.

Procedure:

1. Score each driver for impact on the subject (1-5) and uncertainty (1-5).
2. Rank by impact x uncertainty. Keep the top two.
3. Check independence. If the two drivers move together, take the next one.
4. Name each axis and its two poles.
   Example: "Electrification speed: slow / fast".
5. Build the 2x2. Give each quadrant a short name.
6. Write one paragraph for each quadrant. Use present tense at the
   horizon end date. Describe the world, the position of the subject,
   and the customer.

Rules:

- Each quadrant is a different world. If two quadrants read the same,
  the axes are weak.
- Do not rank the quadrants as good or bad in this step. That is Step 5.

### Step 4: Backcasting

**Input:** the four scenarios.
**Output:** per scenario, a milestone chain and a capability table.

Procedure:

1. Start at the horizon end. Write the end state as a fact.
2. Walk back to today. Put milestones at meaningful dates
   (for example T-5, T-3, T-1 years).
3. For each milestone, ask: "What must be true before this milestone?"
   Add the answer as an earlier milestone. Repeat until you reach today.
4. For each milestone, list the capabilities that it needs:
   skills, toolkits, assets, relationships, and data.
5. Mark each capability: have / partial / missing.
6. Merge the capability lists across scenarios.
   Count the scenarios that need each capability.

Rules:

- A milestone is an event or a state, not an activity.
  "Regulation requires open APIs" is a milestone.
  "Work on APIs" is not.
- Capability names are noun phrases ("API connector toolkit"), not sentences.

### Step 5: Design-thinking bridge (the fourth way)

**Input:** the four scenarios and the capability table.
**Output:** an idea list, a converged shortlist, and test cards.

This bridge follows Roumiantseva (2016): futures thinking generates
scenarios, and design thinking consumes them. Keep divergence and
convergence in separate sections.

**Divergence:**

1. For each scenario, generate 5-10 ideas. Use these prompts:
   - What product or service makes sense only in this world?
   - What artifact from this future can we show today?
     (IDEO: artifacts from the future.)
   - What user need appears, grows, or disappears?
   - What would have to be true for our current plan to win here?
   - What artifact from this future can we build and show today?
     (IDEO: deploy tangibility.)
2. Write each idea as a short card: title, scenario, one sentence.
3. Do not score during divergence.

**Convergence:**

4. Cluster the cards by theme.
5. Score each cluster: impact (1-5) x feasibility (1-5).
   Use the capability table as evidence for feasibility.
6. Keep the top 1-3 clusters.
7. Write a test card for each kept cluster:
   - Test name.
   - Falsifiable pass criterion.
   - Time box and cost.
   - The signal that the test produces.
   - The forecast question that the test informs (Step 6).

Rules:

- A test is cheap. It fits in one iteration of the team.
- A test has a pass criterion that can fail.
- Record the test result in the next run. Do not keep it in the chat.

### Step 6: Forecast tracking

**Input:** key uncertainties from Step 1, and the scenarios they separate.
**Output:** falsifiable forecast questions with estimates and review dates.

Procedure:

1. For each key uncertainty, write a yes/no or numeric question.
2. Add:
   - Resolution date.
   - Resolution criteria: the exact source and the rule to decide
     yes or no.
   - Current estimate (probability, or a range).
   - The scenario pair that the question discriminates.
3. Start from a base rate if a reference class exists.
   Write the reference class.
4. Set a review cadence (for example quarterly). At each review:
   - Add new evidence.
   - Update the estimate.
   - Write one line: why the estimate changed.
5. At the resolution date, resolve the question and update the scenarios.

Rules:

- A third party must be able to resolve the question without asking you.
- "By 2030-12-31" is a date. "Soon" is not.
- Do not delete a question after a bad update. Keep the history.

### Step 7: Output artifacts

**Input:** all steps.
**Output:** `futurecast.md`.

Write one file per run. Use this template:

```markdown
# Futurecast: <subject>

- Date: YYYY-MM-DD
- Horizon: <start year> to <end year>
- Decision this informs: <one sentence>
- Author: <human or agent>

## 1. Brief

<3-5 sentences: subject, market, stage, and why now.>

## 2. Horizon scan

### Signals

| ID | Signal | Confidence | Source |
|----|--------|------------|--------|
| S1 | | | |

### Trends

| ID | Trend | Momentum evidence | Confidence | Source |
|----|-------|-------------------|------------|--------|
| T1 | | | | |

### Drivers

| ID | Driver | STEEP group | Confidence | Source |
|----|--------|-------------|------------|--------|
| D1 | | | | |

### Uncertainties

| ID | Uncertainty | Two poles | Confidence | Source |
|----|-------------|-----------|------------|--------|
| U1 | | | | |

### Sources not read

| Source | Reason |
|--------|--------|

## 3. Cone of plausibility

| Layer | Statement | Separating assumptions |
|-------|-----------|------------------------|
| Possible | | |
| Plausible | | |
| Probable | | |
| Preferable | | |

## 4. Scenario axes and 2x2

Axis X: <name>: <pole A> / <pole B>
Axis Y: <name>: <pole A> / <pole B>

| | Y: <pole A> | Y: <pole B> |
|---|---|---|
| X: <pole A> | Quadrant 1: <name> | Quadrant 2: <name> |
| X: <pole B> | Quadrant 3: <name> | Quadrant 4: <name> |

### Quadrant 1: <name>

<Narrative paragraph. Present tense at the horizon end.>

### Quadrant 2: <name>

### Quadrant 3: <name>

### Quadrant 4: <name>

## 5. Backcast

### Scenario: <name>

| Milestone | Date | Capabilities | Status |
|-----------|------|--------------|--------|

### Capability merge

| Capability | Scenarios that need it | Status |
|------------|------------------------|--------|

## 6. Ideas and tests

### Divergence

| Idea | Scenario | One sentence |
|------|----------|--------------|

### Convergence

| Cluster | Impact (1-5) | Feasibility (1-5) | Score |
|---------|--------------|-------------------|-------|

### Test cards

#### Test: <name>

- Cluster:
- Pass criterion:
- Time box and cost:
- Signal:
- Forecast question:

## 7. Ranked capability gaps

Ranking rule: score = scenarios x criticality / effort.
Criticality: blocker = 3, enabler = 2, nice-to-have = 1.
Effort: S = 1 (1 week or less), M = 2 (1-4 weeks), L = 3 (more than 1 month).

| Rank | Capability | Type (skill / toolkit / asset) | Scenarios | Criticality | Effort | Score | Why now |
|------|------------|-------------------------------|-----------|-------------|--------|-------|---------|

## 8. Indicators to watch

| ID | Question | Resolution date | Resolution criteria | Estimate | Scenarios separated | Review dates |
|----|----------|-----------------|---------------------|----------|---------------------|--------------|

## 9. Assumptions and uncertainty

<Open assumptions, sources not read, and what would change the conclusion.>
```

## Worked mini example

Subject: Ruta, a five-person studio with fleet-maintenance software for
mid-size bus operators in Costa Rica.
Horizon: 2028 to 2033.
Decision: "Do we invest in an API connector toolkit or in a
battery-health model?"

**Step 1, horizon scan (extract):**

| ID | Entry | Confidence | Source |
|----|-------|------------|--------|
| S1 | One San José operator starts a pilot with 20 electric buses. | Medium | Operator press note |
| T1 | Telematics hardware cost falls each year. | High | Two vendor price lists |
| D1 | Fuel price volatility. | High | National fuel regulator data |
| U1 | National EV subsidy policy. Two poles: continues / ends. | Low | Policy discussion |

**Step 2, cone:** Possible: the bus fleets are fully electric.
Plausible: mixed fleets (assumption: the charging build-out continues
at the current rate). Probable: maintenance cost pressure grows
(assumption: fuel prices stay volatile). Preferable: Ruta is the trusted
data layer for mixed fleets (normative, from the studio strategy).

**Step 3, axes:** Electrification speed (slow / fast) x Data openness
(closed / open). Quadrants: Incumbent Moat (slow, closed), OEM Capture
(fast, closed), Best-of-Breed Window (slow, open), Commodity Telemetry
(fast, open).

**Step 4, backcast from "Best-of-Breed Window":** Milestone 2030:
two operators ask for open telematics APIs in tenders. Capability:
API connector toolkit (missing). Milestone 2032: battery-health
reporting is a standard tender item. Capability: battery-health model
(missing).

**Step 5, fourth way:** Idea from "OEM Capture": white-label dashboard
for an OEM. Idea from "Best-of-Breed Window": a maintenance marketplace.
Cluster: integration layer. Impact 4 x feasibility 4 = 16.
Test card: build one connector for the two most common telematics
brands. Time box: three weeks. Pass criterion: two operators sign
letters of intent.

**Step 6, forecast question:** Q1 "Will at least one Costa Rican bus
operator require open telematics APIs in a public tender by
2029-12-31?" Resolution criteria: search of SICOP tender documents;
yes if the tender text requires API access. Estimate: 30%.
Separates: Best-of-Breed Window vs Incumbent Moat.

**Step 7, gap ranking:**

| Capability | Scenarios | Criticality | Effort | Score |
|------------|-----------|-------------|--------|-------|
| API connector toolkit | 3 | 3 | 2 | 4.5 |
| Battery-health model | 2 | 2 | 3 | 1.33 |
| EV policy monitor | 1 | 1 | 1 | 1 |

The full output is in `futurecast.md`. This example shows the shape only.

## Quality checks before you finish

- [ ] Every scan entry has an ID, a confidence, and a source.
- [ ] Every unreachable source is listed, and no content is claimed from it.
- [ ] The cone has four layers and the separating assumptions.
- [ ] The two axes are independent. Each quadrant has a name and a narrative.
- [ ] Each scenario has a backcast with milestones and capabilities.
- [ ] Divergence and convergence are separate sections.
- [ ] Every forecast question has a resolution date and checkable criteria.
- [ ] The gap list is ranked with the stated rule.
- [ ] `futurecast.md` has all sections of the template.
- [ ] The output contains no secrets.
