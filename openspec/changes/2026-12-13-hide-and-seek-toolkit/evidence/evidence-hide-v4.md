# Evidence — hide-and-seek-toolkit v4 restructure (subordinate-hide-v4.md)

Worker: implementer for ONE task (this subordinate contract). No commit, no
push, no PR, no subagents dispatched. All edits inside this worktree
(`toolkits/hide-and-seek-toolkit/`, `openspec/changes/2026-12-13-hide-and-seek-toolkit/`
plus this evidence file and `validation-hide-v4.log` at the worktree root);
the only outside-worktree artifacts are the throwaway generator and its log
under `/tmp/opencode/` (contract Deliverables.2 efficiency clause; not committed).

## Files created

- `toolkits/hide-and-seek-toolkit/skills/<name>/SKILL.md` × 35 — thin shims
  (YAML `name` + trigger-rich `description` with "Use when…" and Spanish
  variants; body = protocol link + authorization/safety note).
- `toolkits/hide-and-seek-toolkit/references/<name>/protocol.md` × 35 —
  protocol SSOTs (Purpose · Authorization gate · When/when-not · numbered
  tool-first workflow · tool table with morluto/personal one-liners and
  agent surface · Evidence · Limits · Cross-references).
  Hand-polished deep protocols: `protect-design-obfuscation-and-verify-builds`,
  `static-recover-control-flow`, `platform-recover-dart-flutter-snapshots`,
  `platform-inspect-android-packages` (official adb/apkanalyzer/apksigner/
  Android CLI folded in, labeled official).
- `toolkits/hide-and-seek-toolkit/references/bibliography.md` — monolith §6
  preserved faithfully (S1–S10; [S3] SentinelOne NOT REACHED HTTP 429 note intact).
- `toolkits/hide-and-seek-toolkit/references/morluto-inventory.md` — 213 rows.
- `toolkits/hide-and-seek-toolkit/references/foundations.md` — 17+8+11.
- `toolkits/hide-and-seek-toolkit/README.md` — rewritten (taxonomy by prefix,
  authorization gate, layout, malware exclusion note, sources pointer).
- `validation-hide-v4.log` (worktree root) — combined stdout+stderr logs.
- `evidence-hide-v4.md` (this file).

## Files deleted (after extraction)

- `toolkits/hide-and-seek-toolkit/skills/hide-and-seek/` (monolith shim)
- `toolkits/hide-and-seek-toolkit/references/hide-and-seek/` (monolith protocol)

Verified absent: checks printed `old monolith skills exists: False`,
`old monolith refs exists: False`; grep for `skills/hide-and-seek/` /
`references/hide-and-seek/protocol` inside the toolkit: no matches.

## Files modified

- `toolkits/hide-and-seek-toolkit/package.json` — skills catalog now the 35
  v4 skills; description broadened so it does not contradict v4.
- `openspec/changes/2026-12-13-hide-and-seek-toolkit/proposal.md`,
  `design.md`, `tasks.md` — updated to v4 taxonomy (change ID kept).
- `openspec/changes/2026-12-13-hide-and-seek-toolkit/specs/hide-and-seek/spec.md`
  — regenerated: 35 skill requirements + authorization, inventory,
  foundations, bibliography requirements (39 `### Requirement:` total).

Registrations verified consistent and **not edited in v4** (they were already
modified in the worktree by the prior scaffold worker — git status shows them
`M` from before this task): `.claude-plugin/marketplace.json` (hide-and-seek-toolkit
0.1.0), `apps/web/src/data/toolkits.json`, `apps/web/src/lib/toolkits.ts`,
`toolkits/hide-and-seek-toolkit/.claude-plugin/plugin.json` (0.1.0). Their
descriptions (obfuscation + authorized RE + Dart stealth_enum) do not
contradict v4, so per contract they were left unchanged.

## Inventory count reconciliation (exact)

Source parsed from `/tmp/opencode/awesome-re.md` (Contents bullets and the
Start-here navigation table excluded; whole Malware analysis section excluded):

| Section | Count |
| --- | --- |
| Learning | 17 |
| File identification and triage | 10 |
| Native analysis | 14 |
| Debuggers | 7 |
| Dynamic instrumentation and tracing | 11 |
| Deobfuscation and anti-analysis | 6 |
| Android and managed code | 13 |
| iOS and macOS | 6 |
| Language runtimes and packagers | 15 |
| Web and protocols | 13 |
| Firmware and hardware | 22 |
| File formats | 11 |
| Game reverse engineering | 12 |
| Binary diffing and patch analysis | 4 |
| Symbolic execution and formal analysis | 11 |
| Instruction lifting and semantics | 6 |
| AI-assisted analysis | 16 |
| Practice and communities | 8 |
| Related lists | 11 |
| **Total** | **213** |

Cross-checks: 177 tool/access entries + 36 foundations (17+8+11) = 213;
Malware analysis excluded = 14 (nowhere listed except the exclusion notes).
Generator asserted `MISSING assignments: []`, `EXTRA: []`, `inventory rows=213`.
Unassigned (honest tag): Heimdall, WhatsABI, RES, re-audit, ReverseAI.
Cross-refs with no own skill: avatar2 (firmware-emulate + debug), ReversePort
(games extract + recover); GDRE Tools one inventory row split by part.

## Validation commands + exact results

Combined logs saved in `validation-hide-v4.log` (worktree root); stderr never
discarded. Exact outputs:

1. `python3 scripts/ci/validate-skills.py toolkits/hide-and-seek-toolkit/skills`
   → `OK: 35 skills validated` (exit 0). All 35 names ≤64 chars, no `--`,
   name matches directory, descriptions ≤1024 chars.
2. `python3 scripts/ci/check-skills-catalog.py`
   → `skills catalog OK (20 units)` (exit 0).
3. `python3 scripts/ci/marketplace_versioning.py sync`
   → no stdout, exit 0 (marketplace/plugin versions match at 0.1.0).
4. `openspec validate 2026-12-13-hide-and-seek-toolkit`
   → first run exit 1: `ADDED "Foundations and exclusion note" must include
   at least one scenario` + same for `"Annotated bibliography"`; fixed by
   adding both scenarios; second run → `Change '2026-12-13-hide-and-seek-toolkit'
   is valid` (exit 0). Both runs preserved in the log.
5. JSON validity (marketplace.json, apps/web toolkits.json, plugin.json,
   package.json) → all `OK` (exit 0).
6. Inventory recount script → `inventory rows: 213`, per-section counts as
   table above; `foundations malware-excluded marks: 4` (3 entry marks +
   1 intro sentence); `bibliography has S3 429: True | S1..S10 present: True`;
   `skills dirs: 35`; `protocol files: 35` (exit 0).
7. Grep checks: no stderr-to-devnull literals in new toolkit files; no
   lingering monolith skill/protocol paths; no broken cross-ref paths in
   generated protocols.
8. Spec coverage script → `skills in spec: 35 /35`, `requirements total: 39`.

## Remaining uncertainty / handoff notes

- **Agent-surface judgments:** where morluto does not state a surface
  (Detect It Easy, pestudio, RESX, Windissect, Recaf, webcrack, RetDec),
  tables say "verify upstream" instead of inventing. Dynamic
  trace/instrument split follows morluto descriptions (observe:
  bpftrace/strace/uftrace/TinyTracer/Sysinternals/System Informer;
  modify: Frida/r2frida/Intel Pin/DynamoRIO/QBDI) — a judgment call the
  controller may adjust.
- **Foundations in inventory:** the 213 includes the 36 foundations entries
  (assigned "foundations reference"); `foundations.md` repeats them with
  full descriptions. If the controller intended the inventory to be
  tool-only (177), the 213-row file still reconciles per the contract's
  "ALL 213 in-scope entries" wording.
- **Versioning:** plugin remains 0.1.0 in both marketplace.json and
  plugin.json (`sync` passes). Whether the integrator must bump before
  push under the pre-push gate (`marketplace_versioning.py check` on the
  commit range) is left to controller integration; this worker did not
  commit, per contract.
- **Validation log:** `validation-hide-v4.log` exists at the worktree root
  (may be gitignored as `*.log`); exact results are quoted above regardless.
- No stopping condition triggered: morluto counts reconcile at 213, §6 was
  located and preserved, no validator contradicts the flat-skill pattern
  (35/35 pass), and nothing conflicts with repo conventions that could be
  cited — AGENTS.md marketplace/package catalog rules were followed.
