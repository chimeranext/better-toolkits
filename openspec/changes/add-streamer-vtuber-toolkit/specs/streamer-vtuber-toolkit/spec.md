# streamer-vtuber-toolkit Specification

## Purpose
New toolkit for live VTuber/streamer production `[VTU]`: rig a Live2D
model from an illustration, manage Live2D models with a CLI harness,
design OBS scenes via an MCP server, plan a livestream with the
STAGE frame, and produce VTuber shows with an original five-area
frame. Recorded-content editing stays in the planned
`content-creator-toolkit` `[CON]`; this toolkit hands off an ISO
recording plus transcript.

## ADDED Requirements

### Requirement: Toolkit identity files exist and agree with the catalog
The repo SHALL contain `toolkits/streamer-vtuber-toolkit/.claude-plugin/plugin.json`
(version 0.1.0), `toolkits/streamer-vtuber-toolkit/package.json`
(name `@chimeranext/streamer-vtuber-toolkit`) whose `skills` catalog
lists exactly the five skill names, and a README stating the `[CON]`
boundary and the SMIX commercial-reference status.

#### Scenario: Catalog matches disk
- **WHEN** the skills catalog check runs over the repo
- **THEN** every cataloged name resolves to an existing skill folder and every skill folder in the toolkit is cataloged

#### Scenario: README declares the boundary
- **WHEN** a reader opens the toolkit README
- **THEN** it states that post-production and clipping belong to `content-creator-toolkit` and that SMIX is a commercial reference only, not vendored

### Requirement: Five SSS skills with substantive protocols
Each of `live2d-rig-from-image`, `live2d-manage-models`,
`obs-design-scenes`, `livestream-plan-stage`, and
`vtuber-produce-shows` SHALL have a thin `SKILL.md` shim whose body
is a title plus one pointer paragraph to
`references/<slug>/protocol.md` (protocol SSOT), and that protocol
SHALL cover when to use the skill, inputs and commands, steps,
verification, honest limits, and (where an upstream applies) a
license/attribution note.

#### Scenario: SSS shim shape passes
- **WHEN** the SSS shim check runs over `toolkits/*/skills`
- **THEN** no new violation is reported for `streamer-vtuber-toolkit`

#### Scenario: Frontmatter is valid
- **WHEN** the skill validator runs over the toolkit `skills/` tree
- **THEN** all five `SKILL.md` files pass (name matches directory, description present and within limits)

### Requirement: Upstream adaptation rules are honored
Protocols SHALL be original text. MIT upstreams SHALL be named with
their license, the Apache-2.0 HKUDS harness SHALL be named with its
license, the `obs-design-scenes` skill SHALL adopt the agentic-obs
surface via MCP without vendoring its server, `livestream-plan-stage`
SHALL declare the broadcast human-native, and `vtuber-produce-shows`
SHALL NOT copy the Alive 9151 article. No AGPL code from
`langcore-live2d-studio` SHALL be adopted, and no unverified
HarDEA/SMIX capability SHALL be claimed.

#### Scenario: Attribution present where required
- **WHEN** a reader opens any of the five protocols
- **THEN** the license/attribution section names the upstream (or states that none applies) and no protocol presents guessed command flags as verified

#### Scenario: Excluded material stays excluded
- **WHEN** the toolkit tree is searched for vendored upstream code, SMIX assets, or langcore-live2d-studio material
- **THEN** no such material is present; SMIX and HarDEA appear only as boundary/reference notes

### Requirement: Verification honesty
This scaffold change SHALL NOT claim executed smokes. The evidence
file SHALL record catalog/frontmatter/spec validation results and
declare the Live2D `.moc3` load, OBS MCP control, and local
test-recording smokes as pending Fase 4 follow-up work.

#### Scenario: Evidence declares pending smokes
- **WHEN** a reviewer reads `evidence/evidence-streamer-vtuber.md`
- **THEN** it lists the commands run with exits, and names the unexecuted tool smokes as pending instead of covered
