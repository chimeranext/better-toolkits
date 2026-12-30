# filmcraft-edit-video — protocol

## Purpose and when to use

Edit video on a timeline with FilmCraft, an open-source
non-linear editor, driven by an agent through its CLI/MCP instead
of mouse-only GUI editing. Use when the user asks to cut, trim,
grade, caption, mix, or export a video project, or to move a
timeline between editors (FCP7 XML, FCPXML, OpenTimelineIO, EDL,
AAF). This is the `[CRF·MOV]` operator skill. Clipping a long
recording into ranked Shorts is `clipmint-generate-shorts`; this
skill edits a project timeline.

## Inputs

- Media files (video, audio, stills, caption files such as SRT)
  and, when continuing work, the FilmCraft project file.
- Edit intent: target sequence, rough structure or exact spans,
  caption/title needs, audio needs, and the delivery preset
  (for example H.264 MP4 with AAC, ProRes, PNG sequence).
- Interchange source/target format when the job is conversion.

## Tool surface (documented upstream only)

FilmCraft (storytold/filmcraft) exposes one command registry to
the UI, the CLI, a JSON control channel, and an MCP server.
Documented entry points:

- `filmcraft-cli commands` — list every engine command with
  parameters. Discovery first: run this and save the listing
  before building any mutating command sequence.
- `filmcraft-cli mcp --headless` — MCP server without a window.
- `filmcraft-cli mcp` — MCP bridged to the running app window
  (requires enabling agent access in the app setting).
- Control-channel envelope (documented): JSON lines such as
  `{"method": "engine.execute", "params": {"command": "...",
  "params": {...}}}`. Use only command ids and parameter shapes
  returned by the discovery step or the upstream control-protocol
  docs; do not guess ids from memory.

Install the release build for the host OS (upstream downloads) or
install the CLI from a checkout. Register `filmcraft-cli mcp` by
absolute path in the MCP client when using MCP.

## Steps

1. Verify the binary: `filmcraft-cli` resolves on PATH (or use its
   absolute path) and run the commands discovery. Work on a copy
   of the project/media; never overwrite the user's only originals.
2. Open or create the project headless (or bridged), import media
   into bins, and confirm each asset linked correctly.
3. Assemble the timeline: place clips (three-point edit or the
   documented place command), trim, set transitions, and add
   titles/caption tracks. Import caption files when the user
   provides them; otherwise create caption text from the user's
   provided transcript.
4. Grade and effects: apply color and effect parameters from the
   discovered registry. Change one variable family at a time so
   the result stays reviewable, and keep edits undoable.
5. Audio: set clip/track levels, ducking, and loudness toward the
   delivery target the user states. Do not normalize destructively
   without confirmation.
6. Export with the chosen preset to a new output path. Keep the
   project file saved alongside so the export is reproducible.
7. Verify the export (below), then report: project path, export
   path, preset, and any registry commands used that a reviewer
   should re-check.

## Output verification

- `ffprobe` on the export: codec, resolution, frame rate,
  duration, and audio streams match the requested preset.
- Extract frames (start, middle, end) with `ffmpeg` and view
  them: no black/unlinked media, captions in place when required,
  grade visible in picture pixels, not only in project state.
- Re-open the saved project state (or list its timeline via the
  registry) and confirm the exported sequence is the saved one.

## Honest limits and verification status

- Verified in this scaffold (2026-12-15): command/MCP entry
  points, interchange formats, and export families above are from
  the storytold/filmcraft README and macro-plan §12.5. No binary
  was run here: `filmcraft-cli` is not on PATH in the scaffold
  environment. Per macro-plan §12.5, Getty/skills source review
  was not execution; this protocol does not upgrade it to one.
- Upstream status is alpha (upstream self-estimates feature
  breadth and production readiness; treat those numbers as
  upstream claims, not measurements by this repo). Known gaps
  upstream: no native `.prproj` import (use FCP7 XML/AAF/OTIO),
  no plugin hosting, delivery-codec limits, and Windows/Linux
  receive less testing than macOS.
- Pending smoke: install `filmcraft-cli`, run `commands`, build a
  minimal project (import one clip, place it, export H.264 MP4),
  verify with `ffprobe` plus extracted frames, and record binary
  version, commands sent, exit codes, and output paths in the
  change evidence before claiming this skill covered.

## License and attribution

Upstream: storytold/filmcraft, dual-licensed MIT **or**
Apache-2.0 at the user's option. This skill chooses Apache-2.0
for any material adapted from upstream and keeps the upstream
notice with it; no upstream code is vendored in this repo, and
the tool is operated externally via its CLI/MCP. Bundled assets
and fonts in upstream builds keep their own licenses (upstream
ATTRIBUTION.md); the ArtCraft name and logos are trademarks, not
covered by the code license.
