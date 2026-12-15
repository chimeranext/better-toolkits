# solidworks-model-parts — protocol

**Tier: [L2].** Proprietary host (SOLIDWORKS) driven through a
third-party MCP/automation toolkit over the native SOLIDWORKS COM
API. The toolkit is not a Dassault Systèmes product.

## When to use

- The deliverable is a SOLIDWORKS part, assembly, or drawing
  (`.sldprt`, `.sldasm`, `.slddrw`), a STEP export from
  SOLIDWORKS, or a macro-verified rebuild.
- The user asks to model a part in SOLIDWORKS or to repair a
  failed feature in an existing SOLIDWORKS file.

Do not use for a generic solid with no SOLIDWORKS deliverable.
Try [L1] `solidcraft-model-parts` first. Neighbours:
`modeling-3d`, `dfm`, `tolerances-fits`, `cad-cam-handoff`.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `wzyn20051216/solidworks-automation-skill` —
  AI skill + MCP toolkit (stdio MCP server), MIT, not archived,
  last push 2026-12-13, release v2.2.0 at fetch time. README
  states the operating rule this protocol adopts: tool success
  is not task success; results are verified before delivery.
  https://github.com/wzyn20051216/solidworks-automation-skill
- Alternate bridge: `vespo92/SolidworksMCP-TS` — TypeScript MCP
  server over COM interop, MIT, SOLIDWORKS 2021–2025, Windows
  10/11. Its README self-labels alpha/experimental and states
  most tools are not validated against a live SOLIDWORKS
  instance. Treat it as a fallback with that warning attached.
- Archived bridge to avoid as primary: `eyfel/mcp-server-solidworks`
  (archived flag set at fetch time).
- Native API: SOLIDWORKS API (COM). Vendor API help fetched
  2026-12-15 with HTTP 200
  (help.solidworks.com/.../api/sldworksapi/welcome.htm).

## Operating boundary

- Platform bound: SOLIDWORKS COM automation is Windows-only.
  State the bound before promising work on macOS/Linux hosts.
- Work on a copy of the part file. A rebuild error SHALL NOT be
  saved over the original.
- Discover the live tool catalogue first. Do not guess COM method
  names, parameters, or MCP tool names from memory; the bridge
  README and the live catalogue govern.

## Workflow

1. **Try [L1] first.** No SOLIDWORKS deliverable: use
   `solidcraft-model-parts`. Record the choice.
2. **Check versions.** Confirm SOLIDWORKS year and bridge support
   range match. Record both versions.
3. **Plan as numbers.** Parameters, sketch planes, feature order,
   expected bounding box, hole positions, and a hand-computed
   volume or mass target where feasible.
4. **Build in stages through the bridge.** Sketch, pad/extrude,
   cuts and holes, fillets last. After each stage, read back
   feature state. A feature that reports success but changes no
   body has failed; re-plan that stage.
5. **Verify.** Rebuild fully. Read back: bounding box, mass or
   volume, feature error list, and hole/feature parameters.
   Compare with the plan numbers. Export STEP to a new path and
   confirm the file exists and is non-trivial in size.
6. **Report.** File paths, versions, stages run, measured vs.
   planned values, and every macro or tool call a reviewer
   should re-check.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven feature-tree work: screenshot the tree, select
one feature, read its dialog values, change one value, rebuild,
screenshot the result and the error area. Risks: tree focus loss,
dialog units ambiguity (mm vs. inch), suppressed-feature mistakes
with no log. State the risks before [L3] work.

## Honest limits

- Smoke status: pending. SOLIDWORKS and both bridges are absent
  on the authoring machine (checked 2026-12-15). First operator
  run: connect, build one plate with one hole, read back the
  bounding box and volume, export STEP, record the cycle.
- COM automation is version-sensitive and single-instance by
  nature. Long unattended runs risk modal dialogs (unit prompts,
  template choices) blocking the bridge.
- The alternate TypeScript bridge is explicitly unvalidated
  upstream. Prefer the primary bridge; cite the alternate only
  with its alpha warning.

## References

- Wzyn. (2026). *SOLIDWORKS automation skill + MCP toolkit*
  (MIT), v2.2.0.
  https://github.com/wzyn20051216/solidworks-automation-skill
- Vespo92. (2026). *SolidworksMCP-TS* (MIT, alpha).
  https://github.com/vespo92/SolidworksMCP-TS
- Dassault Systèmes. (2026). *SOLIDWORKS API help*.
  https://help.solidworks.com/2024/english/api/sldworksapi/welcome.htm
