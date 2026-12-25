## ADDED Requirements

### Requirement: Futurecasting skill

The shared skill set SHALL provide a `futurecasting` skill that drafts
future scenarios for a venture, a product, or a studio portfolio and
converts them into ranked capability gaps.

The skill SHALL have a thin shim at `shared/skills/futurecasting/SKILL.md`
and a complete protocol at `shared/references/futurecasting/protocol.md`.

The protocol SHALL cover these seven steps:
horizon scan, cone of plausibility, scenario axes, backcasting,
the design-thinking bridge, forecast tracking, and the output artifact.

#### Scenario: User asks for a futurecast

- **Given** a user asks to explore future scenarios for a venture, a product, or a portfolio
- **When** the `futurecasting` skill is loaded
- **Then** the agent reads `shared/references/futurecasting/protocol.md`
- **And** the agent runs the seven steps in order
- **And** the agent writes one `futurecast.md`

#### Scenario: Horizon scan entries are sourced

- **Given** the agent builds the horizon scan
- **When** it adds a signal, a trend, a driver, or an uncertainty
- **Then** the entry has an ID, a confidence tag (High, Medium, or Low), and a source
- **And** an entry with no source is marked as an assumption and is not counted as a sourced entry

#### Scenario: An unreachable source

- **Given** a source cannot be read
- **When** the agent drafts the scan
- **Then** the source is listed under "Sources not read" with the reason
- **And** the agent does not assert the content of that source
- **And** the draft continues if at least one other source or the method requirements are available

#### Scenario: The scenario matrix is well formed

- **Given** the agent selects the two highest impact x uncertainty drivers
- **When** it builds the 2x2
- **Then** the two axes are independent
- **And** each of the four quadrants has a name and a narrative paragraph
- **And** each scenario has a backcast with milestones and the capabilities per milestone

#### Scenario: Forecast questions are falsifiable

- **Given** a key uncertainty
- **When** the agent writes a forecast question
- **Then** the question has a resolution date
- **And** the question has resolution criteria that a third party can check without asking the agent
- **And** the question states the scenario pair that it discriminates

#### Scenario: The run produces the required artifact

- **Given** a completed run
- **When** the agent writes the output
- **Then** `futurecast.md` contains the scenarios, the implications, a ranked capability-gap list, and the indicators to watch
- **And** the gap list is ranked with a stated rule
- **And** the output contains no secrets
