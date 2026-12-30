# ableton-produce-music — protocol

**Tier: [L2].** Proprietary host (Ableton Live) driven through
verified third-party MCP servers paired with a Live MIDI Remote
Script that exposes the Python Live API over a local socket. The MCP
servers and Remote Scripts are not Ableton products.

## When to use

- The deliverable is an Ableton Live set (`.als`) or work inside a
  running Live session: building tracks, creating MIDI/audio tracks
  and clips, loading instruments/effects, arranging sections, and
  controlling transport.
- The user asks to compose or edit music in Ableton Live through an
  agent.

Do not use for a video timeline deliverable. Try [L1] first:
`filmcraft-edit-video` (sister branch by slug) handles video
timelines with audio steps, not music production in Live. At this
base no OSS music-production operator skill exists on any branch:
macro-plan §12.5 names `soundcraft-mix-audio` and
`loopcraft-make-beats` as future Craft [L1] candidates, and
`git log --all` found no matching path (checked 2026-12-15). Do not
name them as installed packages; if an integration branch later adds
one, use it before this [L2] path.

## Verified surface (fetched 2026-12-15)

- Primary bridge: `ahujasid/ableton-mcp` — MIT, not archived,
  3582 stars, last push 2026-11-28. README states two components:
  an Ableton Remote Script (`Ableton_Remote_Script/__init__.py`, a
  Live MIDI Remote Script that creates a socket server) and a Python
  MCP server (`uvx ableton-mcp`) that connects to it. Install the
  Remote Script with `uvx --from ableton-mcp ableton-mcp-install-script`
  (`--list-targets` previews folders). Connect: launch Ableton Live,
  open Settings/Preferences -> Link, Tempo & MIDI, select Control
  Surface `AbletonMCP`, set Input and Output to None. Prerequisites:
  Ableton Live 10 or newer, Python 3.8 or newer, uv. Documented
  capabilities: two-way socket communication, track creation and
  manipulation (MIDI and audio), instrument/effect selection from
  Live's library, MIDI clip note editing, Arrangement View
  composition (intro/buildup/drop/breakdown/outro), Session View clip
  firing, and transport control. README warns to run only one MCP
  server instance (not both Cursor and Claude Desktop), notes
  anonymous telemetry is on by default and describes how to disable
  it, and lists limits: complex arrangements may need smaller steps,
  it targets Live's default devices and browser items, and work must
  be saved before extensive experimentation.
  https://github.com/ahujasid/ableton-mcp
- Alternate bridge: `wstierhout/ableton-live-mcp` — MIT, not
  archived, 127 stars, last push 2026-11-30. README states 73
  consolidated typed tools for building tracks, editing MIDI,
  loading instruments and effects, mixing, listening/measuring audio,
  and mastering inside a running Live set, plus offline tools that
  read and diff saved `.als`/`.adg` project files with Live closed.
  A Remote Script runs inside Live and exposes the Live API over a
  local socket. Validated release target: macOS, Ableton Live
  12.4.16, Python 3.10+, uv; Windows and Live 11 compatibility code
  exists but the README states it is not yet verified. PyPI package
  is `mcp-server-ableton-live` (pin `@2.0.1`; README warns
  `ableton-live-mcp` and `ableton-mcp` on PyPI are unrelated
  packages). Install/upgrade Remote Script with
  `uvx mcp-server-ableton-live@2.0.1 install`; check setup with
  `doctor --json`; activate Control Surface `AbletonMCP` (Input/Output
  None) and restart Live. Version 2.0 replaced 156 single-property
  1.x tools with 73 consolidated ones.
  https://github.com/wstierhout/ableton-live-mcp
- Native API: Ableton Live MIDI Remote Scripts (Python Live API).
  Ableton Live product page fetched 2026-12-15 with HTTP 200
  (www.ableton.com/en/live/). Ableton's third-party remote-script
  help article returned HTTP 403 to the automated fetch; no claim
  here relies on its text. Remote-script selection steps above are
  quoted from the upstream READMEs.

## Operating boundary

- Work on a copy or a newly saved Live set. Keep the user's original
  `.als` untouched; save incrementally before heavy edits.
- The bridge requires a running Live session with the Remote Script
  active as a Control Surface. Discover the live tool list first and
  record it; do not guess tool names, parameter names, device names,
  or note/clip ids from memory.
- Pin one bridge and one version. Do not run two MCP server instances
  against the same bridge. If the primary bridge's telemetry is
  unwanted, disable it per README before a long session.
- Audio you cannot hear must not be claimed as verified by ear:
  verification uses read-back state, saved project files, offline
  `.als` inspection where available, and operator listening/export.
  Full audio export is an operator action or a runtime-discovered
  bridge capability; do not invent a bounce/export command.

## Workflow

1. **Try [L1] first.** Confirm no OSS music-production skill exists
   on the integration branch; for video timelines use
   `filmcraft-edit-video`. State the chosen path.
2. **Prepare the host.** Save a copy of the Live set. Install and
   activate the Remote Script per README; restart Live if needed;
   confirm the Control Surface row points to `AbletonMCP` with
   Input/Output None. Start the MCP server and list live tools.
3. **Inspect the set.** Read tempo, scale/root if available, track
   list, existing clips, loaded devices, and transport state. Record
   the baseline.
4. **Plan as numbers.** Write the arrangement plan before editing:
   track names/types, clip lengths in bars, note patterns,
   instruments/effects, section boundaries, and expected track/clip
   counts.
5. **Build in stages.** Create tracks, then load instruments/effects,
   then create and fill MIDI clips, then arrange sections in
   Arrangement View. Read back track counts, clip positions, and MIDI
   note counts after each stage. A step that reports success with no
   new clip or note is a failed step: inspect and fix before
   continuing.
6. **Save.** Save the Live set to a new path or revision. If the
   alternate bridge is used, run its offline `.als` inspection/diff
   with Live closed or from a copy to cross-check the saved state.
7. **Verify.** Compare measured structure against the plan: track
   and clip counts, note counts, tempo, device list, section
   boundaries. Render/export audio only through a discovered tool or
   the operator; when an audio file exists, verify it with `ffprobe`
   (duration, sample rate, channels) and have the operator audition
   it. Confirm the saved `.als` opens and matches the planned state.
8. **Report.** Live set path, Live and bridge versions, tools used,
   plan vs. measured structure, export path if any, and verification
   results.

## GUI fallback ([L3], only after MCP, native CLI, and native API paths are unavailable)

Screenshot-driven Ableton Live production: open a copy, screenshot
the Session/Arrangement view, perform one track/clip/device operation,
screenshot the timeline and device chain, save a copy, re-inspect the
`.als`. Risks: focus loss and grid/zoom drift cause mis-drops, modal
dialogs, browser preview auto-placement, undo granularity varies by
operation, and plugin windows can steal input. State the risks before
[L3] work. Verification in step 7 still applies.

## Honest limits

- Smoke status: pending. Ableton Live and both bridges are absent on
  the authoring machine (checked 2026-12-15). First operator run:
  start Live 12 with the alternate bridge's `doctor --json`, create
  one MIDI track with a default instrument, add a two-bar clip with
  four notes, read back note count, save `.als`, run offline diff,
  record versions and output path.
- Star counts, tool counts, and platform claims are upstream README
  facts on 2026-12-15, not local measurements. The alternate bridge
  validates only macOS Live 12.4.16 per its README; other platforms
  remain unverified.
- The primary bridge has anonymous telemetry on by default; treat
  privacy configuration as part of setup.
- Live device availability depends on the installed Ableton edition
  and content packs; a device name in a plan is only usable after
  runtime discovery confirms it.
- Full audio rendering/bounce is not claimed as a bridge command;
  verify with a runtime-discovered capability or operator export.

## References

- Ahuja, S. (2026). *ableton-mcp* (MIT).
  https://github.com/ahujasid/ableton-mcp
- Stierhout, W. (2026). *ableton-live-mcp* (MIT).
  https://github.com/wstierhout/ableton-live-mcp
- Ableton. (2026). *Ableton Live*.
  https://www.ableton.com/en/live/
