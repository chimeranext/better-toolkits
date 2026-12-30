# shared Specification

## Requirements

### Requirement: Living-spec sync is the documented post-ship step

The repository documentation SHALL describe the post-ship step as running the
sync engine (`opsx-sync-apply`), which updates `openspec/specs/` and moves the
change to the archive in one step. Documentation SHALL NOT present archiving as
a separate manual suggestion.

#### Scenario: Agent closes a change cycle

- **GIVEN** a change merged to `dev`
- **WHEN** the agent closes its cycle
- **THEN** it runs the sync engine and commits the living-spec update on a branch

#### Scenario: No separate archive suggestion

- **GIVEN** any agent guidance file
- **WHEN** it describes the post-ship step
- **THEN** it names the sync engine, not a standalone archive action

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
### Requirement: Read-only OpenCode session history search

The repository SHALL provide a skill and script that search the local OpenCode
session database (`~/.local/share/opencode/opencode.db`) in read-only mode.
The script SHALL NOT write to the database. It SHALL group matches by session
with the session title and date. It SHALL redact token-like strings by default.

#### Scenario: Find where a topic was discussed

- **GIVEN** a local OpenCode database with sessions that mention a term
- **WHEN** the script searches that term
- **THEN** it prints each matching session with its date and title, and the
  context around every match

#### Scenario: Secrets are not printed

- **GIVEN** a matching row that contains a token-like string
- **WHEN** the search prints the row context
- **THEN** the token is masked unless the caller explicitly disables redaction

#### Scenario: The database is untouched

- **GIVEN** any database file
- **WHEN** any subcommand runs
- **THEN** the file hash is identical before and after

#### Scenario: Missing tables degrade gracefully

- **GIVEN** a database that lacks one of the optional tables
- **WHEN** the script runs
- **THEN** it reports the missing table and continues with the rest
### Requirement: Dated verification status per skill

The repository SHALL keep a registry of verification records for skills. Each
record SHALL carry `state`, `host`, `reachable_from_linux`,
`data-last-checked`, `smoke-last-ran`, `smoke-result`, `dogfood-last-ran`,
`dogfood-result`, and `evidence`. Dates SHALL be ISO `YYYY-MM-DD` or `null`.

#### Scenario: A record without dates is invalid

- **GIVEN** a record that omits `data-last-checked`
- **WHEN** the checker runs
- **THEN** it fails and names the record and the missing field

#### Scenario: Verified requires dogfood evidence

- **GIVEN** a record with `state: verified` and `dogfood-last-ran: null`
- **WHEN** the checker runs
- **THEN** it fails and says that verified needs a dogfood date
### Requirement: Query lists answer what can be tested where

The checker SHALL print the skills that are host-blocked, smoke-pending, and
dogfood-pending. Host-blocked SHALL include the host and whether Linux can
reach it.

#### Scenario: Windows-native skills are listed

- **GIVEN** a record with `host: windows-native` and `reachable_from_linux: false`
- **WHEN** the checker prints the host-blocked list
- **THEN** the skill appears there with its host
### Requirement: Unrecorded skills shrink only

The checker SHALL count catalog skills with no record and compare the count
with a baseline file. A count above the baseline SHALL fail.

#### Scenario: New unrecorded skill fails

- **GIVEN** the baseline count and one more catalog skill without a record
- **WHEN** the checker runs
- **THEN** it fails and lists the unrecorded skills
