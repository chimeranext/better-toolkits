# logistics-transcript-skills Specification

## Purpose

Eleven operating skills for `logistics-toolkit`. The skills come from
transcript insights in macro-plan §11. Each skill has one thin SSS
shim and one substantive protocol. Each protocol cites its sources.

## ADDED Requirements

### Requirement: Eleven skills exist as shim plus protocol pairs

The toolkit SHALL contain, for each slug below, one folder
`toolkits/logistics-toolkit/skills/<slug>/` with a `SKILL.md` shim
and one file
`toolkits/logistics-toolkit/references/<slug>/protocol.md`:

- `warehouse-operate-storage` [WHM]
- `warehouse-reconcile-receipts` [WHM·REC]
- `inventory-classify-abc` [INV·ABC]
- `inventory-count-cycle` [INV·CYC]
- `inventory-analyze-turnover` [INV·TRN]
- `transport-plan-routes` [TRN·RTE]
- `freight-calculate-costs` [TRN·FRT]
- `fleet-monitor-kpis` [TRN·FLT]
- `logistics-map-value-stream` [LEAN·VSM]
- `logistics-audit-reverse` [LEAN·REV]
- `transport-measure-kpis` [KPI]

#### Scenario: Agent opens a warehouse storage request

- **WHEN** a user asks how to store and monitor warehouse stock
- **THEN** the agent follows `warehouse-operate-storage` protocol

#### Scenario: Agent opens a freight cost request

- **WHEN** a user asks for a freight rate per kilometre or per hour
- **THEN** the agent follows `freight-calculate-costs` protocol

### Requirement: Each shim is a valid SSS thin shim

Each `SKILL.md` SHALL carry YAML frontmatter. Frontmatter `name`
SHALL equal the folder name. Frontmatter `description` SHALL state
use triggers. The body SHALL hold exactly two paragraphs. Paragraph
one SHALL be a `#` title. Paragraph two SHALL link to the protocol
path and contain the words `(protocol SSOT)`. The shim SHALL NOT
hold method text that duplicates the protocol.

#### Scenario: SSS gate runs on the toolkit

- **WHEN** `.github/scripts/check-sss-shims.py` runs at repo root
- **THEN** it reports zero new violations for the eleven new skills

### Requirement: Each protocol cites sources per key claim

Each `protocol.md` SHALL cite at least one video per key claim. Each
cite SHALL give the video id plus a timestamp or a macro-plan §11
section reference. Claims that rest on a catalog entry without a
transcript SHALL carry an explicit source-gap note. No protocol
SHALL invent a timestamp. No protocol SHALL copy transcript text in
bulk.

#### Scenario: Reader audits a turnover claim

- **WHEN** a reader checks the turnover rate formula source
- **THEN** the protocol points to `YmG9MxCfdmM` at 49:21 or later

#### Scenario: Reader hits a source gap

- **WHEN** a reader looks for a cycle-count transcript timestamp
- **THEN** the protocol states that no such transcript file exists

### Requirement: Catalog matches the folders on disk

`toolkits/logistics-toolkit/package.json` SHALL list all eleven new
names under its `skills` catalog. It SHALL list no name without a
folder. The change SHALL NOT edit any other field of that file.

#### Scenario: Catalog gate runs on the toolkit

- **WHEN** `.github/scripts/check-skills-catalog.py` runs
- **THEN** it reports the catalog in sync with disk

### Requirement: Protocols state the human execution boundary

Each protocol SHALL state which steps a human performs. The skills
act as copilots for physical warehouse and transport work. No
protocol SHALL claim that software alone moves stock or drives a
vehicle. Fase 2 slugs (`production-plan-master`,
`production-plan-materials`, `demand-forecast-plan`,
`costing-process-orders`, `costing-allocate-abc`,
`costing-analyze-break-even`) MAY appear as planned cross-references
only, marked as not yet in repo.

#### Scenario: User asks the bot to drive a route

- **WHEN** a user asks a route skill to execute driving itself
- **THEN** the agent returns plan support and names the human driver
