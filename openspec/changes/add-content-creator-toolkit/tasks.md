# Tasks

## 1. OpenSpec change

- [x] 1.1 Write proposal, design, delta spec, and this task list under `openspec/changes/add-content-creator-toolkit/`

## 2. Toolkit scaffold

- [x] 2.1 Add `toolkits/content-creator-toolkit/.claude-plugin/plugin.json` and `package.json` (`@chimeranext/content-creator-toolkit`, five-slug `skills` catalog)
- [x] 2.2 Add `toolkits/content-creator-toolkit/README.md` with the make-no-mistakes / streamer-vtuber boundary

## 3. Five SSS skills

- [x] 3.1 `clipmint-generate-shorts`: shim plus `references/clipmint-generate-shorts/protocol.md` (app workflow, ranked/captioned output verification, MIT note, Linux pending)
- [x] 3.2 `animation-render-reels`: shim plus protocol (16 style specs, HyperFrames render path, mp4 + contact-sheet verification, MIT note)
- [x] 3.3 `creative-direct-ideation`: shim plus protocol (intake/insight/ideation/evaluate/articulate, SIT/TRIZ, scoring, CC-BY-4.0 attribution to Serge Shima)
- [x] 3.4 `filmcraft-edit-video`: shim plus protocol (`filmcraft-cli commands` discovery, MCP/headless, export verification, MIT-or-Apache-2.0 note, smoke pending)
- [x] 3.5 `photocraft-edit-photo`: shim plus protocol (`photocraft-cli run|batch|mcp`, PSD/layer workflow, export verification, MIT-or-Apache-2.0 note, smoke pending)

## 4. Verify and hand off

- [x] 4.1 Run `openspec validate add-content-creator-toolkit`, `check-skills-catalog.py`, and `check-sss-shims.py`; record exit codes in `evidence/evidence-content-creator.md`
- [x] 4.2 Declare per-binary smoke status (pending where the binary is absent); never claim an unexecuted smoke
- [x] 4.3 Commit in logical groups with CvC messages validated by `prose_gate.py commit-msg`; stage only claimed paths; do not push (controller owns push, PR, and the root `marketplace.json` entry)
