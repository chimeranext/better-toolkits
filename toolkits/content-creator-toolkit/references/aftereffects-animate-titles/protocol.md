# aftereffects-animate-titles — protocol

**Tier: [L2].** Proprietary host (Adobe After Effects) driven
through verified third-party MCP servers over ExtendScript (JSX,
ES3) and file IPC or an in-app panel. The bridges are not Adobe
products. A live After Effects session is required for project
edits.

## When to use

- The deliverable is an After Effects project (`.aep`), a comp
  rendered from After Effects, or title/motion-graphics animation
  built with AE layers, keyframes, expressions, masks, and effects.
- The user asks to create, inspect, or modify compositions, text
  layers, shape layers, or animation in After Effects through an
  agent.

Do not use when no `.aep` deliverable exists. Try [L1] first:
`filmcraft-edit-video` (sister branch by slug; titles/captions on a
timeline) or `animation-render-reels` (sister branch by slug;
HyperFrames vertical animation). Macro-plan §12.5 names
`effectcraft-animate-graphics` as a future Craft [L1] candidate; at
this base no branch contains it (`git log --all` found no match), so
do not claim it as an installed package.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `kumoproductions/mcp-aftereffects` — MIT, not
  archived, 231 stars, last push 2026-10-23. README states Windows
  and macOS, After Effects 2024-2026, Node.js 24+; register with
  `claude mcp add aftereffects -- npx -y @kumoproductions/mcp-aftereffects`.
  No plugin or panel is required inside After Effects for the usual
  single-instance setup; the panel is only needed to drive several
  instances (`AfterFX.exe -m`). Requires Preferences -> Scripting &
  Expressions -> "Allow Scripts to Write Files and Access Network"
  ON. Provides read-only mode, project backups/restore, atomic
  undo-grouped operations (every call is one auto undo group), and
  single-frame rendering to PNG. `docs/TOOLS.md` lists 11 tools across
  4 groups: Inspect (`ae_project_info`, `ae_comp_info`,
  `ae_layer_info`, `ae_version_info`, `ae_context`), Document
  (`ae_save_project`, `ae_project_export_json`,
  `ae_project_import_json`), Render (`ae_render_frame`), Operations
  (`ae_catalog` discovers atomic operations, `ae_do` executes them).
  README documents modal dialog handling (`instance.dismiss_dialog`)
  and `project.open` alias behavior suppressing the missing-files
  dialog. README warns that project contents (comp names, layer
  names, expressions, keyframes, footage paths) may be sent to the
  AI service.
  https://github.com/kumoproductions/mcp-aftereffects
- Alternate bridge: `Dakkshin/after-effects-mcp` — MIT, not archived,
  1029 stars, last push 2026-04-01. README states After Effects 2022+
  and Node.js 14+; build and run a Node MCP server, install the AE
  panel with `npm run install-bridge`, then open Window ->
  mcp-bridge-auto.jsx in After Effects and enable "Auto-run
  commands". Documented tools cover compositions (create/list/info),
  layers (text, shape, solid/adjustment, camera, null, property
  edits, 2D/3D toggle, blend modes, track mattes, duplicate/delete,
  masks), keyframes, expressions, and batch property sets across
  layers.
  https://github.com/Dakkshin/after-effects-mcp
- Additional bridge: `Brainferno/brainferno-mcp-bridge` (Apache-2.0,
  5 stars, pushed 2026-11-22) also exposes After Effects ExtendScript
  tools; the README lists `ae_run_script` as opt-in raw-script access.
  Use it only if the operator accepts raw-script risk.
- Native API: Adobe After Effects ExtendScript scripting. Vendor
  help page "Scripts in After Effects" fetched 2026-12-15 with HTTP
  200 (helpx.adobe.com/after-effects/using/scripts.html). Product
  page returned HTTP 200 (adobe.com/products/aftereffects.html).
  ExtendScript is ES3: `var` only, no arrow functions, no `JSON`.

## Operating boundary

- Work on a copy or a backed-up `.aep`. Never overwrite the user's
  only original; keep the project saved beside any export.
- The bridge requires a running After Effects session with the
  project open. Enable the scripting permission above; without it
  scripts cannot write files or access the network.
- Discovery first: call `ae_catalog` and inspect the live tool list
  before any `ae_do` operation; on the alternate bridge list MCP
  tools and record schemas. Do not guess operation ids, property
  names, or ExtendScript API symbols.
- A modal dialog in After Effects blocks all script execution;
  resolve missing footage/fonts deliberately. Never close or replace
  the open project from a raw script without operator approval.
- Raw-script escape hatches are opt-in and risky. Keep script text in
  task evidence; review before running on shared or NDA projects.

## Workflow

1. **Try [L1] first.** No `.aep` deliverable: use
   `filmcraft-edit-video` for timeline titles/captions or
   `animation-render-reels` for HyperFrames animation. State the
   chosen path.
2. **Prepare host and backup.** Save a working copy or backup.
   Start After Effects with the project open, enable the scripting
   permission, start the MCP server per README, and discover tools
   (`ae_catalog` plus `ae_context` on the primary bridge).
3. **Inspect the project.** Read project path/dirty flag, comp list,
   comp size/fps/duration, and existing layers. Record the baseline
   before edits.
4. **Plan as numbers.** Write the title/animation plan before
   building: comp dimensions/fps/duration, text content and font
   (font must exist in the project or installed fonts), layer
   positions/sizes/colors, keyframe times/values and easing,
   expressions, effects, and expected layer/keyframe counts.
5. **Build in stages.** Create or select the comp, add background and
   text/shape layers, set static properties, then add keyframes and
   expressions, then effects and polish. Read back comp/layer info
   after each stage. A change that reports success with unchanged
   property or missing keyframe is a failed step: inspect and fix.
6. **Preview with frames.** Render single frames to PNG at key times
   (`ae_render_frame` or the alternate bridge's preview capability)
   and view them: text in frame, position, opacity, and animation
   state must match the plan. Frames support the property values;
   they never replace number read-back.
7. **Save and render.** Save the project to a new path or revision.
   For final motion output, use a runtime-discovered render
   capability or the operator's After Effects render queue; do not
   invent CLI flags or render command names. Verify any exported
   video with `ffprobe` (codec, resolution, frame rate, duration,
   audio streams) and extract start/middle/end frames with `ffmpeg`
   and view them.
8. **Report.** Project path, AE version, bridge version, tools and
   operations used, plan vs. measured layer/keyframe property
   values, preview/export paths, and verification results.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven After Effects title animation: open a copy,
screenshot the timeline and composition viewer, change one layer
property or keyframe, screenshot the result, save a copy, re-check
the rendered frame. Risks: modal dialogs blocking input, panel and
workspace variance, playhead/zoom drift, expression errors only
visible in the viewer, and accidental overwrite of the only project
version. State the risks before [L3] work. Export/frame verification
in steps 6-7 still applies.

## Honest limits

- Smoke status: pending. After Effects and the bridges are absent on
  the authoring machine (checked 2026-12-15). First operator run:
  create a 1920x1080 comp, add one text layer with an opacity and
  position keyframe pair, read back layer/keyframe info, render two
  preview frames to PNG, save a copy, record versions and paths.
- Star counts, tool counts, and support ranges are upstream README
  facts on 2026-12-15, not local measurements. The primary bridge
  requires Node.js 24+; the alternate bridge was last pushed
  2026-04-01.
- ExtendScript ES3 is restrictive; modern JavaScript syntax fails.
  Raw script access is an opt-in security decision, not a default.
- The primary bridge README warns that project metadata may be sent
  to the AI service; check NDA/confidentiality constraints before
  operating on sensitive projects.
- Full composition render is not claimed as a bridge command; use a
  discovered render capability or the operator's render queue, and
  verify the export file independently.

## References

- Kumoproductions. (2026). *mcp-aftereffects* (MIT).
  https://github.com/kumoproductions/mcp-aftereffects
- Dakkshin. (2026). *after-effects-mcp* (MIT).
  https://github.com/Dakkshin/after-effects-mcp
- Brainferno. (2026). *brainferno-mcp-bridge* (Apache-2.0).
  https://github.com/Brainferno/brainferno-mcp-bridge
- Adobe. (2026). *Scripts in After Effects*.
  https://helpx.adobe.com/after-effects/using/scripts.html
- Adobe. (2026). *Adobe After Effects*.
  https://www.adobe.com/products/aftereffects.html
