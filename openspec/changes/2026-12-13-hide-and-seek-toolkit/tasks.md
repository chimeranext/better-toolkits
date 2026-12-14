# Tasks — 2026-12-13-hide-and-seek-toolkit

## Implementation (original monolith)

- [x] T1: Fetch the 10 contract sources (2026-12-13); record SentinelOne as not reached (HTTP 429 on both URLs)
- [x] T2: Create `toolkits/hide-and-seek-toolkit/` scaffold (README, plugin.json, package.json)
- [x] T3: Write `skills/hide-and-seek/SKILL.md` thin shim with trigger-rich frontmatter
- [x] T4: Write `references/hide-and-seek/protocol.md` (taxonomy, triage, workflow, Dart case, limits, annotated bibliography)
- [x] T5: Register in `.claude-plugin/marketplace.json` at 0.1.0 (matches plugin.json)
- [x] T6: Register in web catalog (`apps/web/src/data/toolkits.json` + `apps/web/src/lib/toolkits.ts` one-liner)
- [x] T7: OpenSpec change artifacts (proposal/design/tasks/delta spec)

## v4 restructure (35 flat skills)

- [x] T12: Extract morluto inventory from `/tmp/opencode/awesome-re.md`; reconcile counts (213 in-scope; 14-entry Malware analysis excluded to separate toolkit)
- [x] T13: Preserve monolith §6 as `references/bibliography.md`; extract deep-protocol content (protect §1/§3/§5, static-recover §1/§3, Dart §2.4/§4, Android §2.2 + official docs)
- [x] T14: Generate 35 `SKILL.md` shims + 35 `references/<skill>/protocol.md` routing protocols (throwaway generator in /tmp, not committed)
- [x] T15: Hand-polish deep protocols: `protect-design-obfuscation-and-verify-builds`, `static-recover-control-flow`, `platform-recover-dart-flutter-snapshots`, `platform-inspect-android-packages` (incl. official adb/apkanalyzer/apksigner/Android CLI)
- [x] T16: Delete monolith `skills/hide-and-seek/` and `references/hide-and-seek/` after extraction
- [x] T17: Write `references/morluto-inventory.md` (213 rows) and `references/foundations.md` (17+8+11, malware-tagged learning marked excluded)
- [x] T18: Rewrite toolkit `README.md` (taxonomy by prefix, authorization gate, layout, exclusion note, sources)
- [x] T19: Update `package.json` skills catalog to the 35 skills; keep marketplace/plugin/web registrations consistent
- [x] T20: Update OpenSpec proposal/design/spec/tasks to v4 (spec lists the 35 skills as requirements; change ID kept)

## Verification

- [x] T8: `python3 scripts/ci/validate-skills.py toolkits/hide-and-seek-toolkit/skills`
- [x] T9: `python3 scripts/ci/check-skills-catalog.py`
- [x] T10: `python3 scripts/ci/marketplace_versioning.py sync`
- [x] T11: JSON validity of marketplace.json, web toolkits.json, plugin.json, package.json; no stderr-to-devnull literals in new files
- [x] T21: `openspec validate 2026-12-13-hide-and-seek-toolkit` (if CLI available) — logs saved in worktree
- [x] T22: Inventory count reconciliation vs source README (213; per-section counts) — recorded in evidence file
