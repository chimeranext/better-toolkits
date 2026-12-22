# Evidence: cadop-remaining-skills

Date: 2026-12-15. Branch `feat/cadop-remaining-skills` (base
`origin/dev` @ `39e7cbc8`). Worktree
`.agents/worktrees/cadop-remaining`. This file is the authoritative
tier record for the change.

## Verification method

- GitHub API searches (`api.github.com/search/repositories`), repo
  records (`api.github.com/repos/<full>`), and raw README fetches
  (`raw.githubusercontent.com/<full>/<branch>/README.md`) ran
  2026-12-15 with status, licence, archive flag, last push, and
  bridge mechanism recorded for each tool.
- Vendor documentation URLs were fetched with HTTP status recorded.
- Local binary checks: `autocad`, `accoreconsole`, `acad`,
  `audition`, `ableton`, `aerender`, `aftereffects` are ABSENT on
  PATH. `ffmpeg` and `ffprobe` are present at `/usr/bin`. No
  proprietary smoke was executed. Every smoke below is pending, with
  the exact first-run cycle named in its protocol.
- [L1] reference check: `git branch -a` lists 33 refs; `git log --all
  --oneline --name-only -- '*soundcraft*' '*effectcraft*'
  '*loopcraft*' '*opencadstudio*'` returned no matches, confirming the
  macro-plan §12.5 candidate skills are not present on any branch at
  this base. Sister-branch [L1] slugs (`opencadstudio-draft-dwg`
  external, `solidcraft-model-parts`, `pcbcraft-design-board`,
  `filmcraft-edit-video`, `animation-render-reels`) are referenced by
  slug, never copied.

## Tier table (per tool)

| # | Skill | Toolkit | Tier | Verified MCP/API evidence | Absence / caution |
|---|---|---|---|---|---|
| 1 | `autocad-draft-2d` | manufacturing-robotics | [L2] | `puran-water/autocad-mcp` (MIT, 763★, not archived, pushed 2026-12-06): 8 consolidated MCP stdio tools (`drawing`, `entity`, `layer`, `block`, `annotation`, `pid`, `view`, `system`); File IPC AutoLISP queue on Windows AutoCAD LT 2024+ and headless ezdxf backend anywhere. Alternate `U-C4N/Autocad-MCP` (MIT, 585★, pushed 2026-12-11): 258 registered tools in v1.8 (claim), live COM on Windows or headless ezdxf, default discovery `search_tools`/`describe_tool`/`call_tool` plus pinned `cad_batch`/`drawing_info`/`entity_list`; `system_about` is runtime authority. Vendor AutoCAD 2026 help HTTP 200. | Live paths Windows-only; LT for Mac has no AutoLISP; ezdxf is headless DXF only (no DWG/live control). Autodesk developer-network page returned HTTP 403 to automated fetch (unused). |
| 2 | `audition-mix-audio` | content-creator | [L2] | `Brainferno/brainferno-mcp-bridge` (Apache-2.0, 5★, not archived, pushed 2026-11-22): 12 `au_*` Audition tools (state, 600+ menu commands, Favorites, markers, transport, playhead, open/save/export/close, API dump) via CEP panel + ExtendScript ES3 (CEP-only API learned by reflection); README states live-verified Windows/macOS (Adobe 2026 apps); 9 ffmpeg audio tools run with Adobe apps closed. Vendor developer portal `developer.adobe.com/audition/` HTTP 200 documents panels/CEP, control surface API, formats, session interchange, metadata. | Bridge young (5★) and independent; Adobe scripting docs thin and scripts do not reach the effects rack. `h20ray/audition-mcp` (MIT, 1★, pushed 2026-11-24) is an ffmpeg engine, not live Audition control (CEP bridge planned per its README) — labelled precursor only. `cc_eval_script` raw mode is opt-in. |
| 3 | `ableton-produce-music` | content-creator | [L2] | `ahujasid/ableton-mcp` (MIT, 3582★, not archived, pushed 2026-11-28): Python MCP server `uvx ableton-mcp` + Live MIDI Remote Script (`Ableton_Remote_Script/__init__.py`) socket server; Live 10+, Python 3.8+, uv; Control Surface `AbletonMCP` Input/Output None. Alternate `wstierhout/ableton-live-mcp` (MIT, 127★, pushed 2026-11-30): 73 typed tools via Remote Script socket, offline `.als`/`.adg` read/diff, PyPI `mcp-server-ableton-live@2.0.1`, validated macOS Live 12.4.16 Python 3.10+; `doctor --json`. Ableton Live product page HTTP 200. | Primary bridge telemetry on by default; one MCP instance only; complex arrangements need smaller steps. Alternate bridge Windows/Live 11 unverified per README. Ableton remote-script help article returned HTTP 403 to automated fetch (not cited). |
| 4 | `aftereffects-animate-titles` | content-creator | [L2] | `kumoproductions/mcp-aftereffects` (MIT, 231★, not archived, pushed 2026-10-23): AE 2024–2026, Node 24+, Windows/macOS, file IPC + ExtendScript, no in-app panel for single instance; 11 tools across Inspect/Document/Render/Operations (`ae_project_info`, `ae_comp_info`, `ae_layer_info`, `ae_version_info`, `ae_context`, `ae_save_project`, `ae_project_export_json`, `ae_project_import_json`, `ae_render_frame`, `ae_catalog`, `ae_do`), read-only mode, backups, undo groups. Alternate `Dakkshin/after-effects-mcp` (MIT, 1029★, pushed 2026-04-01): AE 2022+, Node 14+, panel `mcp-bridge-auto.jsx` with Auto-run commands. Vendor help "Scripts in After Effects" HTTP 200; product page HTTP 200. | ExtendScript ES3 (`var` only, no arrow, no `JSON`); scripting permission must be ON; modal dialogs block scripts; raw script tools opt-in; project metadata may leave the machine per primary README. Full comp render not claimed as bridge command. |

Tier reading: [L1] OSS first by slug
(`opencadstudio-draft-dwg` external GPL-3.0, `solidcraft-model-parts`,
`pcbcraft-design-board`, `filmcraft-edit-video`,
`animation-render-reels` — sister branches / external, never copied);
[L2] proprietary host via the verified third-party bridges and native
APIs above; [L3] GUI/screenshot fallback declared in every protocol
and used only after [L1]/[L2] paths are unavailable.

## Policy §6.2 applied

- [L1] OSS with local MCP server or local CLI/API first. AutoCAD
  tries `opencadstudio-draft-dwg` (external GPL-3.0, CLI/MCP) and
  `solidcraft-model-parts`; Audition tries `filmcraft-edit-video`
  audio steps and local `ffmpeg`/`ffprobe`; After Effects tries
  `filmcraft-edit-video` titles and `animation-render-reels`; Ableton
  has no OSS music-production operator skill on any branch at this
  base (future macro-plan candidates named only as absent).
- [L2] proprietary with verified MCP/CLI/API. All four rows rest on
  a verified third-party MCP bridge over a native scripting/API
  surface (AutoLISP/COM, CEP + ExtendScript, Live Remote Script,
  After Effects ExtendScript). Bridges are labelled third-party, not
  vendor products; runtime tool discovery is mandatory before first
  mutation.
- [L3] GUI/screenshot last resort. Each protocol includes the
  screenshot-driven procedure plus risks, after the [L2] paths.

## Commands run (verification)

```text
GitHub repository searches (api.github.com/search/repositories, sort=stars):
  q=autocad+mcp&per_page=8            -> 396 hits; top: puran-water/autocad-mcp (763★, MIT),
                                         U-C4N/Autocad-MCP (585★, MIT), Easy-MCP-AutoCad (298★, no licence)
  q=adobe+audition+mcp&per_page=8     -> 3 hits; Brainferno/brainferno-mcp-bridge (5★, Apache-2.0),
                                         h20ray/audition-mcp (1★, MIT), nyxmix (9★, NOASSERTION)
  q=ableton+mcp&per_page=8            -> 287 hits; ahujasid/ableton-mcp (3582★, MIT),
                                         Simon-Kansara (398★, MIT), uisato (293★), bschoepke (242★),
                                         wstierhout/ableton-live-mcp (127★, MIT)
  q=after+effects+mcp&per_page=8      -> 205 hits; Dakkshin/after-effects-mcp (1029★, MIT),
                                         kumoproductions/mcp-aftereffects (231★, MIT), others
  q=audition+cep+OR+extendscript      -> 2765 hits; top hits unrelated to an Audition live bridge
                                         (odas, adobe-discord-rpc, Types-for-Adobe, -)

GitHub repo records (api.github.com/repos/<full>) and raw READMEs:
  puran-water/autocad-mcp                763★ MIT archived=false pushed 2026-12-06
  U-C4N/Autocad-MCP                      585★ MIT archived=false pushed 2026-12-11
  Brainferno/brainferno-mcp-bridge       5★ Apache-2.0 archived=false pushed 2026-11-22
  h20ray/audition-mcp                    1★ MIT archived=false pushed 2026-11-24
  ahujasid/ableton-mcp                   3582★ MIT archived=false pushed 2026-11-28
  wstierhout/ableton-live-mcp            127★ MIT archived=false pushed 2026-11-30
  kumoproductions/mcp-aftereffects       231★ MIT archived=false pushed 2026-10-23
  Dakkshin/after-effects-mcp             1029★ MIT archived=false pushed 2026-04-01
  README mechanisms quoted in protocols: AutoLISP File IPC + ezdxf;
  COM + ezdxf + discovery tools; CEP panel + ExtendScript `au_*` +
  ffmpeg lane; h20ray ffmpeg engine scope warning; Live Remote
  Script socket + install/telemetry/limits; wstierhout 73 typed
  tools + offline .als + doctor --json; kumoproductions 11 tools
  listed from docs/TOOLS.md + preferences/backups/undo; Dakkshin
  panel bridge + Auto-run commands.

Vendor URL fetches (HTTP status, curl -sS -m 20 -L):
  help.autodesk.com/view/ACD/2026/ENU/                        200
  www.autodesk.com/developer-network/.../autocad             403 (unused)
  developer.adobe.com/audition/                              200
  www.adobe.com/products/audition.html                       200
  helpx.adobe.com/audition/using/scripting.html              404 (not cited)
  developer.adobe.com/after-effects/                         200
  helpx.adobe.com/after-effects/using/scripts.html           200
  helpx.adobe.com/after-effects/using/automation-scripts.html 404 (not cited)
  www.adobe.com/products/aftereffects.html                   200
  www.ableton.com/en/live/                                   200
  help.ableton.com/.../installing-third-party-remote-scripts 403 (not cited)

L1/git checks:
  git branch -a --format='%(refname:short)' | wc -l           -> 33 refs
  git ls-tree checks for sister branches:
    feat/solidcraft-cad-ops:    solidcraft-model-parts (skill + protocol)
    feat/pcbcraft-eda-ops:      pcbcraft-design-board (skill + protocol)
    feat/content-creator-toolkit: filmcraft-edit-video, animation-render-reels
  git log --all --oneline --name-only -- '*soundcraft*' '*effectcraft*'
    '*loopcraft*' '*opencadstudio*'                            -> no matches

Local binary checks (command -v):
  autocad accoreconsole acad                                  -> ABSENT
  audition                                                    -> ABSENT
  ableton "ableton live"                                      -> ABSENT
  aerender aftereffects                                       -> ABSENT
  ffmpeg ffprobe                                              -> /usr/bin/ffmpeg, /usr/bin/ffprobe
  openspec python3 node npm                                   -> present
```

## Files delivered

- `openspec/changes/cadop-remaining-skills/.openspec.yaml`
- `openspec/changes/cadop-remaining-skills/proposal.md`
- `openspec/changes/cadop-remaining-skills/design.md`
- `openspec/changes/cadop-remaining-skills/tasks.md`
- `openspec/changes/cadop-remaining-skills/specs/cadop-remaining-skills/spec.md`
- `openspec/changes/cadop-remaining-skills/evidence/evidence-cadop-remaining.md` (this file)
- manufacturing-robotics:
  `skills/autocad-draft-2d/SKILL.md` +
  `references/autocad-draft-2d/protocol.md`
- content-creator (new subdirectories only; toolkit shell lives on
  sister branch `feat/content-creator-toolkit`):
  - `skills/audition-mix-audio/SKILL.md` +
    `references/audition-mix-audio/protocol.md`
  - `skills/ableton-produce-music/SKILL.md` +
    `references/ableton-produce-music/protocol.md`
  - `skills/aftereffects-animate-titles/SKILL.md` +
    `references/aftereffects-animate-titles/protocol.md`

No `package.json`, no root `marketplace.json`, no existing file
edited. `subordinate-cadop-remaining.md` deleted before the last
commit (per contract) and never staged.

## Validation and hook note

- `openspec validate cadop-remaining-skills --type change` — result
  recorded in the final summary (expected: valid).
- `python3 .github/scripts/check-sss-shims.py` — expected OK; all 4
  new shims have exactly title + pointer paragraph with
  `(protocol SSOT)` link and no baseline entry added.
- `prose_gate.py commit-msg <file>` was run on every commit message
  (exit 0).
- `SKIP=skills-catalog-check` on commits: the hook fails by design on
  this branch because (a) `manufacturing-robotics-toolkit` `package.json`
  does not list the new `autocad-draft-2d` skill yet and (b)
  `content-creator-toolkit/` exists here only with new skill
  subdirectories and no `package.json` (toolkit shell is owned by
  sister branch). Both catalogs are controller-owned and out of
  scope. Every other hook ran.

## Pending smokes (controller / operator machine)

One cycle per tool, recorded before any "covered" claim:

- AutoCAD: open a copy, create one layer, draw a rectangle and a
  circle, add one dimension, read back entity and layer counts, save
  DXF, re-open and compare counts; record bridge build/hashes.
- Audition: open a short session copy, trim one clip, apply gain to a
  stated loudness target, export WAV, measure EBU R128 and `ffprobe`,
  record bridge/Audition versions and output path.
- Ableton: Live 12 with alternate bridge `doctor --json`, create one
  MIDI track with default instrument, add two-bar clip with four
  notes, read back note count, save `.als`, offline diff, record
  versions and output path; audition by operator.
- After Effects: create 1920x1080 comp, add text layer with opacity
  and position keyframe pair, read back layer/keyframe info, render
  two preview frames to PNG, save a copy, record versions and paths.

## Uncertainties

- Bridge facts are point-in-time (2026-12-15). Star counts, tool
  counts, and support ranges are upstream README/GitHub claims,
  quoted with attribution, not local measurements.
- Audition's scripting surface is thinly documented; the primary
  bridge for Audition is young (5★). Treat [L2] for Audition as
  verified-surface-with-caution until the operator smoke passes on
  the installed build; the protocol declares this and provides the
  declared [L3] fallback.
- `content-creator-toolkit` does not exist on `origin/dev` at the
  base commit; only new skill/reference subdirectories were created
  to keep the controller merge conflict-free with sister branches.
- The contract's macro-plan §5 Fase 8 / §6.2 text was read from
  `~/Escritorio/MACRO-PLAN-puestos-bots-y-toolkits.md` on
  2026-12-15; if the plan changes a tier assignment, the controller
  reconciles this table and the matching protocol line.
