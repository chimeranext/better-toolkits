# capcut-edit-video — protocol

**Tier: [L3], declared.** CapCut desktop editing is GUI
operation verified by screenshots and export inspection. No
official CapCut API or MCP server exists (verified absence,
2026-12-15). Third-party projects manipulate CapCut draft
files; that is a precursor path, not live-app control, and it
SHALL NOT be reported as an MCP/API integration with CapCut.

## When to use

- The deliverable must open or export in CapCut (desktop or
  Jianying), for example a mobile-first vertical cut with
  CapCut auto captions, effects, or templates.
- The user explicitly asks for CapCut.

Do not use for a Premiere deliverable. Use
`premiere-edit-video` [L2]. Try [L1] `filmcraft-edit-video`
first when no CapCut deliverable exists.

## Absence + precursor evidence (fetched 2026-12-15)

- No ByteDance-published CapCut desktop API/MCP was found. The
  vendor home page (capcut.com) answered HTTP 200 and exposes
  no developer API surface to cite.
- Precursor (third-party, MIT): `xuliang2024/cutcli-cookbook`
  — cookbook/templates for the `cutcli` CapCut/Jianying draft
  CLI; generates standard drafts the desktop app can open.
  https://github.com/xuliang2024/cutcli-cookbook
- Precursor (third-party, MIT): `mrbuslov/capcut-ai-editor`
  (SmartCut) — MCP server that reads CapCut subtitle data and
  rewrites the project (silence/duplicate-take cuts). Its
  README warns it modifies the project in place with no
  backup. Copy first, always.
- Flagged, not primary: `Atx-Guy/capcut-mcp-server` — states no
  licence and requires a separate VectCutAPI server. Do not
  vendor it; resolve licence and provenance before any use.

## Mode selection (record the choice in evidence)

- **Mode A — draft precursor + [L3] finish (preferred when a
  generated assembly fits):** generate the draft with `cutcli`
  from reviewed templates/JSON, open it in CapCut, then run the
  [L3] procedure to confirm and export. Review any installer
  script (the cookbook README shows a `curl … | bash` install)
  before execution.
- **Mode B — pure [L3]:** edit directly in the CapCut GUI per
  the procedure below. Use when media is already assembled in
  a CapCut project or draft generation fails.

## [L3] workflow (screenshot-driven)

1. **Prepare.** Open a copy of the project/draft in CapCut.
   Screenshot the editor home and the timeline view. Record
   app version, project name, resolution, and frame rate.
2. **Plan as timecodes.** Write the edit plan before touching
   the timeline: clip order, in/out points, caption needs,
   audio needs, export preset.
3. **One operation, one screenshot.** Place or trim one clip,
   screenshot the timeline, read back the timecode. Repeat per
   operation. A drifted playhead or wrong-track drop is a
   failed step: undo that operation only, fix the plan entry,
   repeat.
4. **Captions/audio/grade.** Apply per plan family. Screenshot
   the caption track and the preview frame at each cut point.
5. **Export to a new path.** Keep the project saved beside the
   export.
6. **Verify the export file.** `ffprobe` vs. preset; extract
   start/middle/end frames and view them (no black/unlinked
   media, captions in place, grade visible). Reopen the saved
   project and confirm the exported sequence is the saved one.
7. **Report.** Mode used (A or B), app version, project and
   export paths, plan vs. result per operation, verification
   results, and every precursor tool/template used.

## [L3] risks (state to the user before work)

- Draft schema drift: CapCut changes its draft format without
  notice. A generated draft can open with missing media,
  wrong tracks, or silent feature loss. Mode A step 1 (open
  and inspect) is mandatory, never skipped.
- GUI focus loss and timeline zoom variance cause mis-drops;
  undo granularity varies by operation.
- Auto-caption and effects behaviour changes by app version
  and region; read the panel, do not assume yesterday's menu.
- Account/cloud sync can alter the local project state; confirm
  whether the project is local or cloud-synced before edits.

## Honest limits

- Smoke status: pending. CapCut is absent on the authoring
  machine (checked 2026-12-15). First operator run: generate
  the cookbook hello-caption draft, open it in CapCut, confirm
  media and caption, export, verify with `ffprobe` + frames,
  record app version and draft outcome.
- Precursor tools are community projects. Their existence was
  verified (repo, licence, mechanism) on 2026-12-15; their
  compatibility with the user's CapCut version is NOT verified
  until Mode A step 1 passes on that machine.
- Promotion path: only a ByteDance-published API/MCP, or a
  bridge proven against the live app with recorded evidence,
  can raise this tier above [L3].

## References

- Xuliang. (2026). *cutcli-cookbook — CapCut/Jianying draft
  CLI cookbook* (MIT).
  https://github.com/xuliang2024/cutcli-cookbook
- Buslov, M. (2026). *capcut-ai-editor / SmartCut* (MIT).
  https://github.com/mrbuslov/capcut-ai-editor
- CapCut. (2026). *CapCut official site*.
  https://www.capcut.com/
