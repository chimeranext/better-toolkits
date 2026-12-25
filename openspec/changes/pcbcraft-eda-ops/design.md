# Design

## Context

Local state on the authoring machine (verified 2026-12-15):

- Macro-plan `~/Escritorio/MACRO-PLAN-puestos-bots-y-toolkits.md`
  places PCBCraft EDA under `[PCB] EDA — sobre schematics-pcb-design
  [KEEP]` (§2), schedules `pcbcraft-eda-ops` in Fase 2C (§5), and maps
  the upstream tree in §12.2: `docs/automation/`, `docs/book/`,
  `docs/capabilities/`, modes `pcbcraft-cli mcp` and native KiCad 6–10
  import. §6.4 excludes the GPL line from vendoring in this BSL-1.1
  monorepo and routes EDA work to the MIT/Apache line only.
- The toolkit already holds one skill, `schematics-pcb-design`, in SSS
  shape: a thin shim at `skills/schematics-pcb-design/SKILL.md` and a
  protocol at `references/schematics-pcb-design/protocol.md`. The new
  skills follow that exact placement and shape.
- No `pcbcraft-cli` or `pcbcraft` binary exists on PATH on this
  machine (`command -v` returned no path for both names). Cargo exists,
  so building from source stays possible for a later smoke run. This
  change therefore grounds every step in upstream documentation fetched
  from `tangency-labs/pcbcraft` branch `main` on 2026-12-15 through raw
  GitHub URLs, and declares the smoke test pending.
- Upstream grounding fetched for this change: `README.md` (Download,
  What you can do today, Not there yet, AI assistants and MCP),
  `docs/automation/command-api.md`, `docs/automation/board-commands.md`,
  `docs/automation/part-commands.md`, `docs/automation/headless-mcp.md`,
  `docs/automation/ui-automation.md`, `docs/capabilities/manufacturing.md`,
  `docs/capabilities/projects.md`, `docs/mcp.md`,
  `docs/pcb-layout-workflow.md`, `docs/pcb/single-board-update.md`,
  `docs/schematic/kicad-import.md`, `docs/manufacturing/fabrication-mcp.md`,
  `docs/manufacturing/bom-and-placement.md`,
  `docs/manufacturing/assembly-drawings.md`,
  `docs/manufacturing/fabrication-profile-check.md`, and the
  `docs/book/` index (`SUMMARY.md`, `introduction.md`).

## Goals / Non-Goals

**Goals:**

- Two operable skills inside `schematics-pcb-design-toolkit`, one for
  board design and one for manufacturing export, matching the
  macro-plan Fase 2C split.
- Protocols that an agent can execute against a real `pcbcraft-cli mcp`
  session without guessing command parameters, because each step names
  the discovery call that returns the current contract.
- Honest boundaries: MIT/Apache line only, operate-don’t-vendor, and a
  declared pending smoke test instead of a fabricated run.

**Non-Goals:**

- Copying the upstream command catalog into this repo. The catalog
  carries a `catalog_revision` hash and changes per build. The
  protocols teach discovery and name only the stable workflow commands
  that the upstream guides themselves walk through.
- Replacing the reference-only `schematics-pcb-design` skill. KiCad
  project structure, design rules, and netlist-diff guidance stay
  there. The new skills add tool operation on top.
- Editing catalogs or versions. The controller integration step owns
  `package.json`, `plugin.json`, and root `marketplace.json` updates.

## Decisions

### D1: Operate the external binary, vendor nothing

The skills instruct the agent to run `pcbcraft-cli mcp` from a release
download or a local cargo build. No PCBCraft or KiCad source enters
this repo. This matches the macro-plan §6.4 rule for GPL material and
keeps the MIT/Apache line equally clean: the repo holds agent
instructions and citations, not upstream code. Any future vendoring
would need its own change with per-file license notices.

### D2: Split by workflow verb, not by upstream file

Upstream splits its docs by topic file. Agents act by intent, so the
toolkit splits by the two intents in macro-plan §5 Fase 2C:

- `pcbcraft-design-board`: parts, board setup, footprint assignment,
  reviewed sync, placement, routing, zones, ERC/DRC, KiCad import.
- `pcbcraft-export-manufacturing`: export preconditions, fabrication
  package, connectivity check of exported files, BOM/placement,
  variants, assembly profiles, assembly drawing, capability profile.

Shared rules (session choice, discovery discipline, error codes) appear
in both protocols in condensed form, each with pointers to the upstream
source. Duplication stays small and each protocol stands alone when an
agent loads only one of them.

### D3: Runtime discovery over a frozen catalog copy

Both protocols require `list_commands` with `detail: false` first,
then `describe_commands` in small batches (upstream guidance: around
8–10 commands per call for clients with output limits, 64 maximum).
The documents report `command_api_version` 3 at fetch time. Protocols
state that fact as a fetch-time observation and require the agent to
read the live value, pin it when reproducibility matters, and refresh
on `version_mismatch`. `expected_revision` checks gate every edit, and
agents branch on error `code` values, never on message text. These
rules come from `docs/automation/command-api.md` and prevent the most
common failure class: stale parameters sent to a changed catalog.

### D4: Session choice as an explicit step

Upstream offers three session shapes with different command sets:

| Shape | Entry point | Revision | Window and UI commands |
|---|---|---|---|
| Live desktop | Editor open, local connection enabled | Shared with the human editor and its undo history | Available, including `ui.*` automation |
| Headless | `pcbcraft-cli mcp --project <path>` | Own counter, not saved, not comparable across sessions | Refused with `needs_live_editor` |
| Headless read-only | `pcbcraft-cli mcp --read-only --project <path>` | Own counter | Refused, plus edits refused with `out_of_scope` |

The design protocol carries the full table because session choice
gates import paths, save behavior, and which commands exist. The
export protocol carries a condensed version because export commands
mostly run in any session, while file writing stays with the caller
under headless MCP and with the desktop save path under live MCP.

### D5: Reviewed sync as the schematic-to-board rule

Upstream applies schematic changes to a board through a reviewed
update (`pcb.preview_update` returning a `plan_token`, then
`pcb.apply_update`), not through silent mutation. Package assignment
belongs to the desired state and only becomes board geometry at Apply.
The design protocol makes preview-review-apply the required path and
names `pcb.initialize_update_baseline` as the one-time adoption step
for boards without an accepted baseline. This keeps footprint
assignment, pending removals, and connectivity acceptance visible to
the operator before geometry changes.

### D6: Export ends with file verification, not file generation

`pcb.export_fabrication` returns file contents without building a ZIP.
The export protocol therefore assigns archive creation to the caller
and requires `pcb.check_fabrication_connectivity` on the exported set
before any handoff claim. The check reads the files themselves, so it
catches artwork errors that board-level DRC cannot see. Its stated
limits (no source-revision proof, plated holes treated as through
holes) become explicit handoff caveats in the protocol.

## Risks

- Upstream churn: PCBCraft calls itself early development, and the
  README lists incomplete ERC/DRC coverage, advanced routing, and
  assembled 3D/STEP export as not-yet work. Commands or limits may
  change after the 2026-12-15 fetch. Mitigation: discovery-first
  discipline in both protocols and fetch-date stamps on citations.
- No local smoke run backs the protocols. A wrong parameter name in a
  protocol would survive review. Mitigation: the first operator run
  starts read-only against a bundled example (dual-LED or sensor-node)
  and records results before any edit workflow is called verified.
- The catalog gate blocks commits of the new skill folders until the
  controller lists the two names. Mitigation: this change records the
  drift as a declared pending integration item with exact follow-up
  steps, instead of editing out-of-scope catalog files.

## Tasks

- See `tasks.md` in this change folder. Verification commands and
  results go to `evidence/evidence-pcbcraft-eda.md`.
