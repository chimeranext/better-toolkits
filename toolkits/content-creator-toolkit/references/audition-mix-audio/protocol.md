# audition-mix-audio — protocol

**Tier: [L2].** Proprietary host (Adobe Audition) driven through a
verified third-party MCP bridge over a CEP panel and ExtendScript
(ES3, CEP-only API), plus an ffmpeg audio lane. The bridge is not an
Adobe product. Audition's scripting surface is thinly documented by
Adobe, and upstream notes that it reaches multitrack sessions and
clips but not the effects rack; protocols state that limit plainly.

## When to use

- The deliverable is an Adobe Audition multitrack session
  (`.sesx`), an Audition export, an Audition effect chain/Favorite
  applied in-app, or a mix that must be finished in Audition.
- The user asks to clean up dialogue, set loudness, duck music under
  voice, trim silence, place markers, or mix tracks in Audition.

Do not use when no Audition deliverable exists. Try [L1] first:
`filmcraft-edit-video` (sister branch by slug; its audio steps cover
clip/track levels, ducking, loudness toward a delivery target) or
local `ffmpeg`/`ffprobe` (checked present at `/usr/bin` on the
authoring machine 2026-12-15) for loudness normalization, trim, and
delivery checks. Macro-plan §12.5 names `soundcraft-mix-audio` as a
future Craft [L1] operator skill; at this base no branch contains it
(`git log --all` found no match), so do not claim it as an installed
package.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `Brainferno/brainferno-mcp-bridge` — Apache-2.0,
  not archived, 5 stars, last push 2026-11-22. README states 135
  tools across six Adobe apps; Audition section lists 12 `au_*` tools:
  app/document state, 600+ menu commands (list and run), Favorites
  (apply a saved effect chain hands-off), markers, transport
  (play/stop/record), playhead, open, save, export, close, and a dump
  of the scripting API for the installed build. It runs a CEP panel
  inside Audition (Window -> Extensions -> Brainferno MCP Bridge) and
  drives Audition ExtendScript ES3 through a CEP-only API learned by
  reflection. README states typed tools are verified live on Windows
  and macOS (Adobe 2026 apps). Raw script execution
  (`cc_eval_script`) is off unless `BRAINFERNO_MCP_ALLOW_RAW_SCRIPTS`
  is explicitly enabled; keep it off unless the operator accepts the
  risk.
  https://github.com/Brainferno/brainferno-mcp-bridge
- Companion audio lane (same bridge): 9 ffmpeg tools that run with
  Adobe apps closed — probe, loudness measurement (EBU R128),
  two-pass loudness normalization, convert/extract, trim, trim
  silence, denoise, mix, waveform image. These use the operator's
  installed `ffmpeg`; they are not Audition control.
- Precursor, not live control: `h20ray/audition-mcp` — MIT, not
  archived, 1 star, last push 2026-11-24. README is explicit: it is
  an ffmpeg-based engine for audio engineering around Audition, not a
  remote control for Audition's UI; a live CEP panel bridge is a
  planned separate phase. Its 8 tools are `audio_probe`,
  `loudness_measure`, `loudness_normalize`, `dialogue_cleanup`,
  `silence_detect`, `silence_trim`, `duck_music`, `audio_convert`.
  Do not report this project as an Audition MCP integration.
- Native API: Adobe Audition developer portal fetched 2026-12-15
  with HTTP 200 (developer.adobe.com/audition/); it documents panels
  and web-service integration, control-surface API, custom file
  formats, multitrack session import/export, metadata, and preview
  control. Adobe Audition product page returned HTTP 200
  (adobe.com/products/audition.html).

## Operating boundary

- Work on a copy of the session and media. Never overwrite the
  user's only originals; write exports to a new path.
- The live bridge requires a running Audition session with the CEP
  panel loaded. Session state, Favorites, and menu commands depend on
  the installed Audition build; dump the scripting API and list MCP
  tools first. Do not guess `au_*` tool names, menu command ids, or
  ExtendScript symbols.
- Audition ExtendScript is ES3 (`var` only, no arrow functions, no
  `JSON`). Upstream states the Audition scripting API reaches
  multitrack sessions and clips but not the effects rack; for
  effects-rack operations that the bridge cannot reach, use the
  declared [L3] GUI path or the ffmpeg lane with operator approval.
- Favorites apply a saved effect chain hands-off; confirm the
  Favorite name and that a backup copy exists before running it.
- Keep the ffmpeg lane separate in reports: it is offline file
  processing, not live Audition automation.

## Workflow

1. **Try [L1] first.** No `.sesx` or Audition-exported deliverable:
   use `filmcraft-edit-video` audio steps or local `ffmpeg`/`ffprobe`.
   State the chosen path.
2. **Prepare copies.** Copy the session and referenced media to a
   working folder. Record original paths.
3. **Start host and bridge.** Open the session copy in Audition,
   enable Window -> Extensions -> Brainferno MCP Bridge, start the
   MCP server per README, list live tools, and dump the scripting API
   for this build. Record bridge version and Audition version.
4. **Inspect the session.** Read open document state, tracks, clip
   ranges, markers, sample rate, and current loudness/peak baseline
   through the bridge or its ffmpeg probe/loudness tool. Compare with
   the delivery target the user states (for example EBU R128 or a
   platform target).
5. **Edit in stages.** Apply one family at a time: loudness or gain,
   dialogue cleanup, silence trim, music ducking under voice,
   markers/transport, Favorites where requested. Re-measure after
   each stage and keep changes reversible. Do not normalize
   destructively without confirmation.
6. **Save and export.** Save the Audition session copy and export
   the mix to a new file path with the requested format. Keep the
   session beside the export for reproducibility.
7. **Verify the file, not the tool reply.** Run `ffprobe` and EBU
   R128 loudness measurement on the export (sample rate, channels,
   duration, integrated LUFS, true peak, LRA) against the requested
   target. Re-open the saved session or dump state and confirm markers,
   tracks, and clip placement match the plan. A step that reports
   success with unchanged loudness or missing clips is a failed step.
8. **Report.** Session path, export path and format, bridge and app
   versions, tools/commands used, measured before/after loudness and
   peaks, and verification results.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven Audition mixing: prepare copies, screenshot the
session and mixer panels, change one parameter or apply one Favorite,
screenshot the result and any error dialog, save a copy, re-measure
the export. Risks: modal dialogs, focus and panel-layout variance,
effects-rack controls unreachable by scripting and hidden at small
window sizes, no programmatic undo across external edits, and
accidental overwrite of the only session. State the risks before
[L3] work. Export verification in step 7 still applies.

## Honest limits

- Smoke status: pending. Audition and both bridges are absent on the
  authoring machine (checked 2026-12-15). First operator run: open a
  short session copy, trim one clip, apply gain toward a stated
  loudness target, export WAV, measure with `ffmpeg` EBU R128 and
  `ffprobe`, record versions, exit codes, and output path.
- The primary bridge is young (5 stars) and independent of Adobe.
  Treat its live verification claims as upstream claims until the
  operator smoke passes on the installed Audition build.
- Audition's scripting API is thinly documented and does not reach
  the effects rack per the precursor README. The protocol does not
  promise effects-rack automation through ExtendScript.
- `h20ray/audition-mcp` is an ffmpeg engine, not live Audition
  control; it may be used as an offline file-processing precursor,
  never reported as an Audition integration.
- Star counts, tool counts, and platform claims are upstream README
  facts on 2026-12-15, not local measurements.

## References

- Brainferno. (2026). *brainferno-mcp-bridge* (Apache-2.0).
  https://github.com/Brainferno/brainferno-mcp-bridge
- h20ray. (2026). *audition-mcp* (MIT).
  https://github.com/h20ray/audition-mcp
- Adobe. (2026). *Audition developer hub*.
  https://developer.adobe.com/audition/
- Adobe. (2026). *Adobe Audition*.
  https://www.adobe.com/products/audition.html
