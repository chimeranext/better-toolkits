# solidcraft-cad-ops Specification

## Purpose

Operation skills for the external SolidCraft CAD tool
(tangency-labs/solidcraft, MIT OR Apache-2.0, branch `main`) in the
manufacturing-robotics toolkit: model parametric parts, export a
jointed assembly as URDF, draft workshop plans from a model, and
read welding symbols on blueprints. The toolkit operates the
binary. It does not vendor SolidCraft code.

## ADDED Requirements

### Requirement: Four operation skills in SSS shape

The toolkit SHALL contain four skills — `solidcraft-model-parts`,
`solidcraft-export-urdf`, `cad-draft-workshop-plans`,
`welding-read-blueprints` — each as a thin `SKILL.md` shim under
`toolkits/manufacturing-robotics-toolkit/skills/<name>/` whose body
points to
`toolkits/manufacturing-robotics-toolkit/references/<name>/protocol.md`
as the protocol SSOT.

#### Scenario: Agent loads a skill

- **WHEN** a user asks to model a bracket in SolidCraft, export a
  robot assembly as URDF, draft a workshop plan from a model, or
  read the weld symbols on a blueprint
- **THEN** the agent reads the matching shim, follows it to the
  protocol, and operates `solidcraft-cli`, its MCP server, or its
  command scripts

### Requirement: Protocols cite real upstream commands

Each protocol SHALL give only command ids, tools and parameters
that appear in a cited upstream path (`docs/features.md`,
`docs/mcp.md`, `docs/urdf.md`, `docs/weld-symbols.md`,
`docs/weld-tool.md`, `docs/scripts.md`, or an upstream `skills/`
file) and SHALL cite that path next to the command group. Each
protocol SHALL instruct the agent to confirm the live schema with
`solidcraft-cli commands`, MCP `find_commands`, or MCP
`describe_command` before use, because the binary is authoritative
over the docs.

#### Scenario: Command drift is caught before a build

- **WHEN** the installed binary renames a parameter relative to
  `main` docs
- **THEN** the protocol schema check fails first and the agent
  follows the binary schema, not the stale doc value

### Requirement: External operation only, no vendored code

The skills SHALL operate an external `solidcraft-cli` install
(release package, `uvx solidcraft mcp`, `pip install solidcraft`,
or source build). This change SHALL NOT add SolidCraft source
code, binaries, or assets to the repo, and SHALL NOT edit the
toolkit `package.json` catalog or the root `marketplace.json`.
Catalog registration is the controller step.

#### Scenario: Fresh machine use

- **WHEN** a user installs SolidCraft and opens a
  manufacturing-robotics session
- **THEN** the four skills operate that install through CLI
  scripts or MCP, with no SolidCraft code inside this repo

### Requirement: Honest limits and pending smoke

Each protocol SHALL state its limits from the upstream status
docs (planned `drawing.*` ids, provisional GD&T and weld-symbol
geometry, refused URDF cases). The evidence file
`openspec/changes/solidcraft-cad-ops/evidence/evidence-solidcraft-cad.md`
SHALL record the binary-absence check and declare the smoke run
pending when `solidcraft-cli` is not installed. It SHALL NOT
claim an execution that did not happen.

#### Scenario: No binary on the authoring machine

- **WHEN** `solidcraft-cli` is absent (`which` exit 1)
- **THEN** the evidence names the exact smoke commands still to
  run and marks the smoke pending

### Requirement: Workshop plans use only shipped drawing commands

`cad-draft-workshop-plans` SHALL use only `drawing.*` ids that
`docs/features.md` lists without a `planned` marker, SHALL name
the planned GD&T and sheet weld-symbol ids as not shipped, and
SHALL end with `drawing.check` and a sheet export before any plan
is called ready.

#### Scenario: Planned command refused

- **WHEN** the agent needs a GD&T frame on a sheet
- **THEN** the protocol states that `drawing.gdt` is planned,
  offers a transcribed note instead, and does not claim a compliant
  frame was placed

### Requirement: Welding reading transcribes before it interprets

`welding-read-blueprints` SHALL teach the agent to fix the symbol
system first (ISO 2553:2019 A or B, or AWS A2.4:2020), transcribe
arrow side, other side, size meaning, length or intermittent
spacing, contour, all-round and field marks, and tail text, and
only then interpret the requirement or compare it with a model
weld from `weld.export`. It SHALL NOT convert ISO sizes to AWS
sizes, and SHALL NOT present a transcription as a standards
compliance claim.

#### Scenario: Intermittent fillet on an ISO sheet

- **WHEN** a blueprint shows `3x50 (50)` beside a fillet triangle
  on the dashed side of an ISO A symbol
- **THEN** the skill reports three 50 mm fillets at 100 mm centre
  pitch (50 mm clear gap) on the other side, names the size
  prefix that was on the sheet, and flags any conversion it did
  not make
