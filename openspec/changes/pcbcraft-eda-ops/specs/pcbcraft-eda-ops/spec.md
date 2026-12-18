# pcbcraft-eda-ops Specification

## Purpose

Operate PCBCraft (MIT/Apache line only) as an external EDA tool from
`schematics-pcb-design-toolkit` through `pcbcraft-cli mcp`: design a
board from schematic parts through routing and checks, then export and
verify fabrication and assembly files.

## ADDED Requirements

### Requirement: MIT/Apache operate-only boundary

The toolkit SHALL contain agent instructions only for the
`tangency-labs/pcbcraft` MIT OR Apache-2.0 line, operated as an
external binary through `pcbcraft-cli mcp`. Neither protocol SHALL
reference, fetch, vendor, or adapt the `pcbcraft-gpl` GPL-3.0 line, and
neither SHALL include vendored PCBCraft or KiCad code.

#### Scenario: Agent is asked for the GPL line
- **WHEN** a user asks to use `pcbcraft-gpl` commands or code
- **THEN** the agent refuses that line and works through the MIT/Apache `pcbcraft` tool instead

#### Scenario: Fresh machine has no binary
- **WHEN** `pcbcraft-cli` is absent from PATH
- **THEN** the agent states that the binary must be installed or built first and does not claim any command ran

### Requirement: Board design protocol coverage

The `pcbcraft-design-board` protocol SHALL cover board creation and
setup, footprint assignment, the reviewed schematic-to-board sync,
placement, routing and copper zones, ERC and DRC checks, KiCad import
routes, and the live versus headless MCP session choice. The protocol
SHALL cite each topic to an upstream documentation path in
`tangency-labs/pcbcraft`.

#### Scenario: Sync a schematic change to a board
- **WHEN** a schematic part gains a footprint or a net changes
- **THEN** the agent previews the update, reviews blockers, and applies it with the preview token before routing

#### Scenario: Import a KiCad project
- **WHEN** the source design lives in KiCad 6–10 files
- **THEN** the agent uses a documented import route (CLI, live file command, or headless schematic import) into a fresh destination and stops on any exactness refusal

### Requirement: Manufacturing export protocol coverage

The `pcbcraft-export-manufacturing` protocol SHALL cover export
preconditions, fabrication output (Gerber layers, drill files, optional
Gerber X3 assembly layers, optional IPC-D-356A test netlist), BOM and
placement files with variants and assembly profiles, the assembly
drawing, the fabricator capability check, and connectivity
verification of the exported file set. The protocol SHALL cite each
topic to an upstream documentation path.

#### Scenario: Export then verify a fabrication package
- **WHEN** DRC is clean for the current revision and zone fill is current
- **THEN** the agent exports the package, writes the returned files, and runs the connectivity check on the files before any handoff

#### Scenario: Pending board changes block assembly export
- **WHEN** removals or package changes still wait for a reviewed update
- **THEN** the agent applies the update first and does not work around the export refusal

### Requirement: Runtime discovery and revision discipline

Both protocols SHALL require command discovery through `list_commands`
and `describe_commands` at session start, live reading of
`command_api_version` and `catalog_revision`, `expected_revision` on
edits, and branching on error codes rather than message text. Neither
protocol SHALL present a frozen copy of the upstream command catalog
as the contract.

#### Scenario: Catalog version mismatch
- **WHEN** a pinned call returns `version_mismatch`
- **THEN** the agent refreshes discovery, adapts the call, and retries without bypassing the pin check

#### Scenario: Stale revision after a human edit
- **WHEN** an edit returns `stale_revision` with a current revision
- **THEN** the agent re-inspects the project and re-plans instead of retrying the stale request

### Requirement: SSS shim shape

Each new skill SHALL follow the SSS shape of the toolkit: a thin
`SKILL.md` shim whose body holds a title paragraph and one pointer
paragraph with the protocol link and `(protocol SSOT)`, plus the full
protocol text at `references/<skill-name>/protocol.md`. The shim
description SHALL carry the trigger phrases for agent routing.

#### Scenario: Agent routes a PCBCraft request
- **WHEN** a user asks to assign footprints or export Gerbers through PCBCraft
- **THEN** the matching skill description routes the request and the shim pointer leads to the full protocol

### Requirement: Declared pending smoke and catalog integration

The change SHALL declare the local `pcbcraft-cli` smoke test as pending
until an operator runs discovery against the real binary, and SHALL
declare catalog registration as a controller integration step. Evidence
SHALL record both items with the commands that prove their state.

#### Scenario: Review before controller integration
- **WHEN** a reviewer runs the catalog gate on this branch
- **THEN** the gate reports drift limited to `pcbcraft-design-board` and `pcbcraft-export-manufacturing`, with no other drift
