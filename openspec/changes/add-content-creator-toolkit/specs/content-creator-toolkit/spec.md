# content-creator-toolkit Specification

## Purpose
Recorded/post content production toolkit: ideation, animation
reels, clipping long recordings to verticals, video editing, and
photo editing, as SSS operator/protocol skills over external tools.

## ADDED Requirements

### Requirement: Toolkit scaffold mirrors the catalog pattern
The repo SHALL contain `toolkits/content-creator-toolkit/` with
`.claude-plugin/plugin.json`, a `package.json` named
`@chimeranext/content-creator-toolkit` whose `skills` field lists
exactly the five skill slugs under source
`chimeranext/better-toolkits`, and a `README.md` declaring the
boundary with `make-no-mistakes-toolkit` (process) and
`streamer-vtuber-toolkit` (live).

#### Scenario: Catalog gate passes
- **WHEN** `python3 .github/scripts/check-skills-catalog.py` runs
- **THEN** it exits 0 and reports the skills catalog is OK

### Requirement: Every skill is an SSS shim plus a substantive protocol
Each of `clipmint-generate-shorts`, `animation-render-reels`,
`creative-direct-ideation`, `filmcraft-edit-video`, and
`photocraft-edit-photo` SHALL have a thin `SKILL.md` shim whose body
is a title plus one pointer paragraph to
`references/<slug>/protocol.md` (protocol SSOT), and that protocol
SHALL exist and cover when-to-use, inputs/commands, steps, output
verification, honest limits, and license/attribution.

#### Scenario: SSS gate passes without baseline entries
- **WHEN** `python3 .github/scripts/check-sss-shims.py` runs
- **THEN** it exits 0 with no new violation for this toolkit

### Requirement: No vendored upstream code and no invented commands
Protocols SHALL NOT vendor upstream code, templates, fonts, or case
libraries, and SHALL NOT instruct commands the upstream README does
not document. ClipMint SHALL be operated as its documented app
workflow; FilmCraft and PhotoCraft SHALL be operated through their
documented CLI/MCP discovery surfaces.

#### Scenario: Undocumented CLI is not presented as fact
- **WHEN** a reader looks for a ClipMint headless command in the protocol
- **THEN** the protocol states none is documented and gives the app workflow plus file-output verification instead

### Requirement: Honest verification status per skill
Each protocol SHALL declare what is verified and what smoke remains
pending, and SHALL NOT claim a binary executed when it did not run.
Craft operator skills SHALL require their create -> edit -> export
-> inspect-output smoke before being described as covered.

#### Scenario: Missing binary is stated, not hidden
- **WHEN** `filmcraft-cli`, `photocraft-cli`, ClipMint, or `hyperframes` is absent from PATH
- **THEN** the matching protocol and the change evidence say the smoke is pending

### Requirement: Upstream attribution travels with the adapted material
`creative-direct-ideation` SHALL carry the CC-BY-4.0 attribution to
Serge Shima / smixs/creative-director-skill in its protocol. The
MIT and MIT-or-Apache-2.0 skills SHALL name their upstream repo and
license in their protocol and SHALL keep the upstream notice with
any material adapted from it.

#### Scenario: Reader can trace every skill to its upstream
- **WHEN** a reader opens any of the five protocols
- **THEN** the license/attribution section names the upstream repo, its license, and the adoption mode (operate or adapt)
