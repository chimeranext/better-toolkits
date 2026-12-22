# fieldcraft-cae-ops Specification

## Purpose

Operation skills for the external FieldCraft CAE tool (Rust,
MIT/Apache-2.0, tangency-labs/fieldcraft `develop`) in the
manufacturing-robotics toolkit: mesh a CAD body, solve structural
and thermal FEA, solve fluid flow, and verify a quantity against
the upstream V&V oracle. The toolkit operates the binary; it does
not vendor FieldCraft code.

## ADDED Requirements

### Requirement: Four operation skills in SSS shape

The toolkit SHALL contain four skills — `fieldcraft-mesh-hex`,
`fieldcraft-solve-fea`, `fieldcraft-simulate-cfd`,
`fieldcraft-verify-oracle` — each as a thin `SKILL.md` shim under
`toolkits/manufacturing-robotics-toolkit/skills/<name>/` whose body
points to `toolkits/manufacturing-robotics-toolkit/references/<name>/protocol.md`
as the protocol SSOT.

#### Scenario: Agent loads a skill
- **WHEN** a user asks to hex-mesh a bracket, run a linear static
  solve, run a lattice-Boltzmann flow, or check a result against a
  benchmark
- **THEN** the agent reads the matching shim, follows it to the
  protocol, and operates `fieldcraft-cli` or its MCP server

### Requirement: Protocols cite real upstream commands

Each protocol SHALL give only command ids and parameters that
appear in the cited upstream path (`docs/features.md`, a
`docs/manual/**` page, `docs/mcp.md`, or a `docs/formats/**` page)
and SHALL cite that path next to the command. Each protocol SHALL
instruct the agent to confirm the live schema with
`fieldcraft-cli commands` or MCP `list_commands` before use,
because the binary is authoritative over the docs.

#### Scenario: Command drift is caught before a solve
- **WHEN** the installed binary renames a parameter relative to
  `develop` docs
- **THEN** the protocol's schema check fails first and the agent
  follows the binary schema, not the stale doc value

### Requirement: External operation only, no vendored code

The skills SHALL operate an external `fieldcraft-cli` install
(release package, Nix, or source build). This change SHALL NOT add
FieldCraft source code, binaries, or assets to the repo, and SHALL
NOT edit the toolkit `package.json` catalog or the root
`marketplace.json`; catalog registration is the controller's step.

#### Scenario: Fresh machine use
- **WHEN** a user installs FieldCraft and opens a
  manufacturing-robotics session
- **THEN** the four skills operate that install through CLI scripts
  or MCP, with no FieldCraft code inside this repo

### Requirement: Honest limits and pending smoke

Each protocol SHALL state its limits from the upstream manual's
Limitations section (refused elements, refused steps, unsupported
physics). The evidence file
`openspec/changes/fieldcraft-cae-ops/evidence/evidence-fieldcraft-cae.md`
SHALL record the binary-absence check and declare the smoke run
pending when `fieldcraft-cli` is not installed; it SHALL NOT claim
an execution that did not happen.

#### Scenario: No binary on the authoring machine
- **WHEN** `fieldcraft-cli` is absent (`command not found`)
- **THEN** the evidence names the exact smoke commands still to run
  and marks the smoke pending

### Requirement: Verification skill uses the oracle discipline

`fieldcraft-verify-oracle` SHALL teach case selection from
`docs/oracle.md` (reference value, tolerance, and reason per
quantity), a solve of the same quantity, and a pass/fail compare
inside the stated tolerance. It SHALL state the oracle state at
fetch time (630 of 640 quantities pass, 10 known failures,
151 active cases, 6 pending, `develop` @ fetch date) and SHALL NOT
quote the stale README figure (170 of 176) as current.

#### Scenario: Quantity inside tolerance
- **WHEN** the agent solves an oracle case (for example a
  cantilever tip deflection, tolerance 0.5%)
- **THEN** the skill reports reference, computed value, error,
  tolerance and verdict, and names any known-failure case instead
  of hiding it
