# visualarq-coordinate-bim — protocol

**Tier: [L3], declared.** VisualARQ objects are operated through
the Rhino GUI with screenshot verification. No MCP server and no
verified scripting bridge for VisualARQ-specific objects was found
on 2026-12-15. This declaration is the deliverable for this tool;
it is not a blockage and it SHALL NOT be upgraded to an API claim
without new verification recorded in the change evidence.

## When to use

- The deliverable needs VisualARQ objects: parametric walls,
  slabs/floors, roofs, stairs, spaces/zones, doors/windows,
  schedules, or IFC export from VisualARQ.
- The user asks to coordinate a VisualARQ model inside Rhino.

Do not use for plain Rhino geometry. Use `rhino-model-3d` [L2]
(a verified MCP bridge exists for generic Rhino). Try [L1]
`solidcraft-model-parts` first only when no Rhino/VisualARQ
deliverable exists at all.

## Absence evidence (fetched 2026-12-15)

- GitHub repository search `visualarq in:name,description`:
  8 results, none an MCP server. The nearest are old content
  libraries and script snippets (last pushes 2017–2025), none a
  maintained bridge.
- A second search with a Python qualifier returned no usable
  bridge repository.
- The vendor support site (visualarq.com/support/) answered
  HTTP 200; its fetched text exposed no developer API surface to
  cite. Absence here means "not verified in this pass", not
  "proven not to exist anywhere".

## In-session API check (mandatory before [L3] work)

Before the first GUI edit, the agent SHALL check, in the installed
Rhino/VisualARQ session, whether a scripting surface for
VisualARQ objects is actually present (for example Grasshopper
VisualARQ components or a Python namespace visible in the Rhino
Python editor). Record the exact observation (present with names,
or absent) in the task evidence.

- If a surface is present: STOP. Do not improvise calls from this
  protocol. Report the surface names to the controller; a future
  change may promote this skill to [L2] with verified evidence.
- If absent: proceed with the [L3] procedure below.

Never fabricate VisualARQ class, component, or command names.

## [L3] workflow (screenshot-driven)

1. **Prepare.** Open a copy of the `.3dm` file in Rhino with
   VisualARQ loaded. Screenshot the viewport and the VisualARQ
   panel. Record units, current style, and layer state.
2. **Plan as numbers.** Write the target before any click: object
   type, style, anchor points, dimensions, heights. Derive
   expected values (wall length × height area, slab extent).
3. **Place one object.** Use the VisualARQ toolbar/panel for one
   object only (one wall run, one slab). Screenshot after the
   placement command. Read back position and size in the
   properties panel.
4. **Verify the object.** Compare the read-back values with the
   plan. Screenshot the object selected. A misplaced anchor or a
   wrong style is a failed stage: delete or undo that object,
   fix the plan entry, and repeat step 3.
5. **Repeat per object type.** Schedules and IFC export come last,
   after geometry checks pass. Export IFC to a new path.
6. **Close-out.** Save the `.3dm` copy under the agreed name.
   Report per object: type, planned values, read-back values,
   screenshot file names. Attach the in-session API check result
   from the section above.

## [L3] risks (state to the user before work)

- Modal dialogs and panel focus loss can redirect input; a click
  in the wrong panel creates the wrong object class.
- OSNAP and viewport precision hide small offsets; screenshot
  pixels do not prove millimetres. Read-back numbers in panels
  are the proof, and panel text can be truncated at small window
  sizes.
- Undo exists in Rhino, but a long GUI session has no command-log
  replay. The plan-vs-read-back table is the audit trail.
- VisualARQ object styles are version-specific. A style name in
  one install may not exist in another; read the panel, do not
  assume.

## Honest limits

- Smoke status: pending by construction. Rhino and VisualARQ are
  absent on the authoring machine (checked 2026-12-15). This
  protocol was verified for absence evidence, not for a live edit.
- Generic-geometry steps delegated to `rhino-model-3d` [L2] keep
  that skill's limits. Delegation SHALL NOT be reported as
  VisualARQ object automation.
- Promotion path: if a maintained VisualARQ MCP/scripting bridge
  appears, verify repo, licence, and mechanism; rewrite the tier
  line; keep the [L3] section as fallback only.

## References

- VisualARQ (Asuni). (2026). *VisualARQ support*.
  https://www.visualarq.com/support/
- GitHub repository search `visualarq in:name,description`
  (8 results, 2026-12-15) — absence evidence, recorded in
  `openspec/changes/cadop-tool-op/evidence/evidence-cadop.md`.
- Macro-plan §6.2: [L3] GUI/screenshot is the last resort and must
  be declared by protocol when no MCP/API path is verified.
