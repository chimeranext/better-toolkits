# premiere-edit-video — protocol

**Tier: [L2].** Proprietary host (Adobe Premiere Pro) driven
through a third-party MCP server over Adobe's documented
CEP (ExtendScript) production bridge, with UXP as the newer
surface. The server is not an Adobe product. A live Premiere
session is required.

## When to use

- The deliverable is a Premiere project (`.prproj`), a sequence
  cut in Premiere, or an export rendered by Premiere/Media
  Encoder from that project.
- The user asks to assemble, trim, caption, grade, mix, or
  export a timeline in Premiere through an agent.

Do not use for a project that has no Premiere deliverable. Try
[L1] `filmcraft-edit-video` first (sister branch, by slug).
Interchange note: FilmCraft documents no native `.prproj`
import; use FCP7 XML/AAF/OTIO when a timeline must move between
the [L1] and [L2] paths.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `hetpatel-11/Adobe_Premiere_Pro_MCP` — MIT,
  not archived, last push 2026-12-15. README claims 284 Premiere
  tools behind `search_tools` / `invoke_tool`, 13 context
  resources, 10 guided prompts; "CEP is the supported production
  bridge; Adobe UXP is generally available". Local MCP server.
  https://github.com/hetpatel-11/Adobe_Premiere_Pro_MCP
- Alternate bridge: `leancoderkavy/premiere-pro-mcp` — MIT,
  last push 2026-12-13. README claims 453 core tools across 72
  modules over a local CEP bridge, plus 98 capability-gated
  tools with a connected UXP host, via Adobe's documented UXP
  and CEP/ExtendScript APIs. Local-first, npm package
  `premiere-pro-mcp`.
- Native APIs: Premiere Pro UXP API and CEP/ExtendScript.
  Vendor developer page fetched 2026-12-15 with HTTP 200
  (developer.adobe.com/premiere-pro/).

## Operating boundary

- Work on a copy of the project and media. Never overwrite the
  user's only originals.
- Discovery first: use the bridge search/list entry point
  (`search_tools` on the primary bridge) and record the tool
  schemas before any mutating call. Do not guess ids from
  memory or from this protocol.
- Session shape is live-GUI (CEP/UXP panels run in Premiere).
  No headless render equivalence is claimed; batch export
  still depends on the host app and Media Encoder state.

## Workflow

1. **Try [L1] first.** No `.prproj` deliverable:
   `filmcraft-edit-video`.
2. **Start bridge + host.** Open the project copy in Premiere.
   Start the local MCP server per its README. Discover tools.
3. **Inspect the project.** Read sequences, bins, timeline
   state, and media linkage. Confirm every asset is linked
   before edits.
4. **Assemble in stages.** Import/bin, rough assembly, trims,
   titles/captions, audio levels/ducking, grade. Change one
   variable family per stage; keep sequence saves between
   stages. Import caption files when provided; otherwise build
   caption text only from a user-provided transcript.
5. **Export to a new path** with the agreed preset. Keep the
   saved project beside the export for reproducibility.
6. **Verify the export file, not the timeline state.**
   `ffprobe`: codec, resolution, frame rate, duration, audio
   streams vs. preset. Extract start/middle/end frames with
   `ffmpeg` and view them: no black or unlinked media,
   captions present when required, grade visible in pixels.
7. **Report.** Project path, export path, preset, bridge name
   and version, tool-call families used, and verification
   results.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven Premiere editing: one panel operation,
screenshot, timeline read-back, save a copy. Risks: playhead
and focus loss, panel workspace variance, accidental overwrite
of the only sequence version, silent render-queue failures.
State the risks before [L3] work. Export verification in
step 6 still applies.

## Honest limits

- Smoke status: pending. Premiere Pro and both bridges are
  absent on the authoring machine (checked 2026-12-15). First
  operator run: connect, import one clip, place it, add one
  caption, export H.264 MP4, verify with `ffprobe` + frames,
  record versions and exit codes.
- Bridge tool counts differ (284 vs. 453) because the projects
  partition the API differently. Tool existence is a runtime
  discovery result, never a protocol promise.
- UXP surface coverage grows by Premiere version. CEP remains
  the production bridge per the primary README; do not promise
  UXP-only features on older installs.

## References

- Het Patel. (2026). *Adobe Premiere Pro MCP* (MIT).
  https://github.com/hetpatel-11/Adobe_Premiere_Pro_MCP
- Leancoderkavy. (2026). *premiere-pro-mcp* (MIT).
  https://github.com/leancoderkavy/premiere-pro-mcp
- Adobe. (2026). *Premiere Pro developer hub*.
  https://developer.adobe.com/premiere-pro/
