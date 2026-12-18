# revit-model-bim — protocol

**Tier: [L2].** Proprietary host (Autodesk Revit) driven through a
third-party MCP gateway over the native Revit API (.NET). The
gateway is not an Autodesk product.

## When to use

- The deliverable is a Revit project (`.rvt`), a sheet set, a
  schedule, or an IFC export from Revit.
- The user asks to model or query BIM elements in Revit: walls,
  floors, rooms, families, views, or MEP/structural systems.
- The user asks to edit an existing `.rvt` model in place.

Do not use for a generic parametric part with no Revit deliverable.
Try [L1] `solidcraft-model-parts` first (sister branch, linked by
slug, not copied). Tool-agnostic neighbours in this toolkit:
`modeling-3d`, `dfm`, `tolerances-fits`.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `bimwright/rvt-mcp` — local .NET MCP gateway for
  Revit 2022–2027, Apache-2.0, not archived, last push 2026-12-15.
  README claims 263 MCP tools: query/edit BIM elements, views,
  schedules, families, C# scripting, local session, no cloud relay.
  https://github.com/bimwright/rvt-mcp
- Alternate bridge: `mcp-servers-for-revit/mcp-servers-for-revit`
  — TypeScript MCP server + C# Revit add-in + command set over the
  Revit API, MIT, Revit 2020–2026, last push 2026-04-05. Use only
  if the primary bridge does not support the installed Revit year.
- Native API: Autodesk Revit API (.NET). Vendor help home fetched
  2026-12-15 with HTTP 200 (help.autodesk.com/view/RVT/).
- Tool names and parameters in this protocol are deliberately not
  enumerated: discover them from the live gateway at session start.

## Operating boundary

- Operate only a local, licensed Revit install and a local bridge
  install. Vendor no bridge code into this repo.
- Work on a copy of the project. A failed edit SHALL NOT be
  reported as saved.
- Never claim an element exists, moved, or saved until the gateway
  answered in the current session. A missing binary means stop and
  report the missing prerequisite.

## Workflow

1. **Try [L1] first.** If no `.rvt` deliverable exists, offer or
   use `solidcraft-model-parts` and stop. Record the choice.
2. **Check versions.** Confirm the Revit year is inside the
   bridge support range (2022–2027 for the primary bridge) before
   the first connect attempt.
3. **Start the session.** Open the target project (or a copy) in
   Revit. Start the gateway per its README. List the live MCP
   tools and save the listing with the task evidence.
4. **Inspect before edit.** Query the model state first: project
   units, levels, categories in scope, and the current elements
   the task touches. Compute expected counts, positions, and
   parameter values before any mutating call.
5. **Edit in small batches.** One logical change per batch (for
   example one wall type run, one room set). Re-query after each
   batch. On an error, read the gateway error, fix that step only,
   and re-inspect before retry. Never retry a failed mutating call
   unchanged.
6. **Verify against the plan.** Re-query element counts,
   dimensions, and parameters. Compare with the numbers from
   step 4. A screenshot supports the numbers; it does not replace
   them.
7. **Save and sync.** Save the project to the agreed path. Report:
   project path, Revit year, bridge name and version, counts
   before/after, and every mutating tool call used.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

1. Open the project copy. Take a screenshot. Read the active view,
   workset, and selection state from the picture before any click.
2. Make one change. Screenshot again. Confirm the change in the
   picture and in the properties palette.
3. Save under a new name. Reopen the saved file and screenshot the
   changed view.

Risks: modal dialogs steal focus, ribbon layout varies by year and
workspace, a misclick can delete or move elements with no
programmatic undo trail, and screenshot resolution hides small
parameter text. State these risks to the user before [L3] work.

## Honest limits

- Smoke status: pending. No Revit or bridge binary exists on the
  authoring machine (checked 2026-12-15, all ABSENT). The first
  operator run SHALL start read-only (list tools, query one
  element from a sample project), record results in the change
  evidence, and only then claim the edit path.
- The bridge is a third-party project. Tool coverage, error
  shapes, and Revit-year support can change without Autodesk
  notice. Runtime discovery wins over this protocol.
- Revit models are binary and often team-shared. Coordinate
  worksets and file ownership with the user before a multi-edit
  session.

## References

- Bimwright. (2026). *rvt-mcp — local MCP gateway for Autodesk
  Revit 2022–2027* (Apache-2.0).
  https://github.com/bimwright/rvt-mcp
- MCP Servers for Revit. (2026). *mcp-servers-for-revit* (MIT).
  https://github.com/mcp-servers-for-revit/mcp-servers-for-revit
- Autodesk. (2026). *Revit API help*.
  https://help.autodesk.com/view/RVT/2026/ENU/
- Macro-plan §6.2 (adoption policy), §5 Fase 8 (proprietary tool
  operation): places this skill at [L2] with [L1] tried first.
