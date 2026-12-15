# shared-gwscli-skills Specification

## Purpose
Transversal shared skills for the official Google Workspace CLI
(`gwscli`): the packaged official skill vendored from the binary, plus
community Gmail/Drive skills adapted to official commands, installed
through the shared-skills catalog.

## ADDED Requirements

### Requirement: Official packaged skill vendored as shim plus protocol
The repo SHALL contain `shared/skills/gwscli/SKILL.md` (thin shim) and
`shared/references/gwscli/protocol.md` holding the text extracted by
`gwscli skills install --dir <staging> --overwrite`, preceded by a
provenance header naming the binary version and extraction date. The
extracted body SHALL NOT be hand-edited.

#### Scenario: Refresh replaces protocol body only
- **WHEN** `gwscli` is updated and skills are re-extracted
- **THEN** only the protocol body changes; the shim and catalog stay as they are

### Requirement: Adapted community skills target only the official binary
Each vendored adapted skill SHALL contain no instruction that invokes
the community `gws` binary, `--params`, `--json`, `--page-all`, or
`--dry-run` flags. Community syntax MAY appear in provenance or gap
notes. Every `gwscli` command cited SHALL exist in the installed
binary's `--help` surface.

#### Scenario: Gap is stated instead of faked
- **WHEN** an upstream recipe needs `quotaBytesUsed` ordering
- **THEN** the vendored recipe states the official surface cannot sort by size and gives the enumerated workaround with its limits

### Requirement: Catalog and bootstrap registration
All seven skill names SHALL be listed in the `shared/skills/package.json`
catalog, the package version SHALL increase, and each name SHALL have a
`shared/bootstrap/skills/<name>` symlink to `../../skills/<name>`.

#### Scenario: Catalog matches disk
- **WHEN** the catalog consistency hook runs
- **THEN** every catalog name resolves to an existing skill folder and every skill folder is cataloged

### Requirement: Safety posture carried into vendored skills
Vendored skills SHALL state: never run `auth login`/`auth setup` in
scripts or background jobs; confirm with the user before write or
delete actions; start from read-only bundles or single read actions.

#### Scenario: Destructive recipe asks first
- **WHEN** a vendored recipe performs a write such as `create_filter` or `trash_message`
- **THEN** its steps require explicit user confirmation of the exact criteria or ids before execution
