# Tasks: cadop-remaining-skills

## 1. OpenSpec change scaffold

- [x] 1.1 Write `openspec/changes/cadop-remaining-skills/proposal.md`
- [x] 1.2 Write `openspec/changes/cadop-remaining-skills/design.md` (context, tier policy, decisions, risks)
- [x] 1.3 Write `openspec/changes/cadop-remaining-skills/specs/cadop-remaining-skills/spec.md` (delta spec)
- [x] 1.4 Write `openspec/changes/cadop-remaining-skills/.openspec.yaml`

## 2. Verification base (2026-12-15)

- [x] 2.1 GitHub API searches + repo records per tool: AutoCAD MCP, Adobe Audition MCP, Ableton MCP, After Effects MCP
- [x] 2.2 Fetch README mechanisms for primary and alternate bridges (AutoLISP File IPC + ezdxf, COM + ezdxf, CEP + ExtendScript, Remote Script socket, ExtendScript file IPC, panel bridge)
- [x] 2.3 Verify absence of proprietary binaries on PATH and confirm ffmpeg/ffprobe present
- [x] 2.4 Verify vendor documentation URLs with HTTP status (AutoCAD 2026 help 200, Adobe Audition developer 200, Adobe After Effects scripts help 200, Ableton Live product 200; Ableton remote-script help 403 to automated fetch)
- [x] 2.5 Verify [L1] references by slug against sister branches and confirm absent macro-plan candidate paths (`soundcraft-mix-audio`, `loopcraft-make-beats`, `effectcraft-animate-graphics`)

## 3. Manufacturing skill (2D drafting)

- [x] 3.1 `autocad-draft-2d` [L2]: shim + protocol (puran-water/autocad-mcp MIT + U-C4N/Autocad-MCP MIT over AutoLISP/COM/ezdxf, [L1] `opencadstudio-draft-dwg` and `solidcraft-model-parts` first, drawing read-back verification, declared [L3] fallback)

## 4. Content-creator skills (audio and motion)

- [x] 4.1 `audition-mix-audio` [L2]: shim + protocol (Brainferno MCP Bridge Apache-2.0 CEP + ExtendScript, ffmpeg audio lane, [L1] `filmcraft-edit-video` + ffmpeg first, h20ray/audition-mcp labelled precursor, EBU R128 and export verification)
- [x] 4.2 `ableton-produce-music` [L2]: shim + protocol (ahujasid/ableton-mcp MIT Remote Script socket, alternate wstierhout/ableton-live-mcp MIT 73 typed tools + offline `.als`, telemetry and platform warnings, [L1] absence recorded)
- [x] 4.3 `aftereffects-animate-titles` [L2]: shim + protocol (kumoproductions/mcp-aftereffects MIT file IPC + ExtendScript, alternate Dakkshin/after-effects-mcp MIT panel, [L1] `filmcraft-edit-video` / `animation-render-reels` first, frame render and export verification)

## 5. Evidence and validation

- [x] 5.1 Write `openspec/changes/cadop-remaining-skills/evidence/evidence-cadop-remaining.md` (per-tool tier table, commands run with results, pending smokes)
- [x] 5.2 Run `openspec validate cadop-remaining-skills --type change`
- [x] 5.3 Run `python3 .github/scripts/check-sss-shims.py`
- [x] 5.4 Run `prose_gate.py commit-msg` on every commit message; commits use `SKIP=skills-catalog-check` (declared in evidence)

## 6. Out of scope for this change (controller)

- [ ] 6.1 Register the four skill names in their toolkit `package.json` skills catalogs and bump versions (manufacturing-robotics, content-creator)
- [ ] 6.2 Install each proprietary tool + bridge and run the pending smokes listed in the evidence
- [ ] 6.3 Reconcile the content-creator-toolkit shell files from the sister branch on integration
