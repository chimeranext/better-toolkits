# Proposal — 2026-12-13-hide-and-seek-toolkit

Change ID: `2026-12-13-hide-and-seek-toolkit`
Spec domain: `toolkit:hide-and-seek-toolkit`

## Why

No toolkit in this monorepo covers code obfuscation or the authorized
reverse engineering that undoes it. Teams shipping Android/managed apps,
JS bundles, Dart/Flutter binaries, native code, firmware, or games need
one reusable reference that explains both sides — **hide** (renaming,
string encryption, control-flow flattening, packers/commercial protectors,
anti-tamper checks, anti-LLM obfuscation) and **seek** (triage and
deobfuscation with evidence) — so agents answer from a sourced protocol
instead of improvising.

v4 restructure: the original single-skill monolith (`hide-and-seek`) is
extracted into **35 flat skills**, one concern each
(`<group>-<verb>-<object>`), indexed from the full morluto/
awesome-reverse-engineering inventory (213 in-scope entries).

## What Changes

- `toolkits/hide-and-seek-toolkit/` restructured to v4:
  - 35 skills under `skills/<name>/SKILL.md` (thin shims), each with
    `references/<name>/protocol.md` (protocol SSOT), grouped by prefix:
    identify (1), parse (1), static (4), debug (1), dynamic (4),
    formal (2), emulate (1), platform (8), protocol (1), domain (11),
    protect (1)
  - Old monolith deleted after extraction (`skills/hide-and-seek/`,
    `references/hide-and-seek/`); its §6 bibliography preserved in
    `references/bibliography.md`
  - Deep protocols: `protect-design-obfuscation-and-verify-builds`,
    `static-recover-control-flow`,
    `platform-recover-dart-flutter-snapshots`,
    `platform-inspect-android-packages` (the latter folds in official
    Android docs: adb, apkanalyzer, apksigner, Android CLI agents/AVDs)
  - `references/morluto-inventory.md` — all 213 in-scope entries with
    section, assigned skill, and agent surface; counts reconcile to the
    source README. The 14-entry Malware analysis section is excluded to
    a separate toolkit (one-line note only).
  - `references/foundations.md` — Learning (17) + Practice and
    communities (8) + Related lists (11); malware-tagged learning
    entries marked excluded.
  - Honestly unassigned (reference, no own skill in v4): Heimdall,
    WhatsABI, RES, re-audit, ReverseAI. avatar2 and ReversePort are
    cross-references inside firmware/debug and games skills.
  - `README.md` rewritten: taxonomy index by prefix, when-to-use,
    authorization gate, layout, exclusion note, sources pointer.
- Registration kept consistent: root `.claude-plugin/marketplace.json`
  entry (0.1.0), web catalog entries, `plugin.json`; `package.json`
  skills catalog updated to the 35 skills.

## Capabilities

### New Capabilities

- 35 flat skills (the list above), each a sourced routing protocol:
  purpose, when/when-not, tool-first workflow, tool table with agent
  surface, evidence, limits, cross-references. Deep protocols for
  protect/static-recover/Dart/Android.

### Modified Capabilities

- (none — the superseded single `hide-and-seek` skill is extracted, not
  modified in place)

## Impact

- Toolkit: `toolkits/hide-and-seek-toolkit/` (35 skills + 35 protocols +
  bibliography + inventory + foundations)
- Registration: `package.json` skills catalog (35); marketplace/plugin/web
  entries unchanged (descriptions do not contradict v4)
- OpenSpec change updated to v4 (this directory); change ID kept

## Non-goals

- **No instructions to bypass protections on software without authorization**
  — every protocol gates on ownership/permission and sandbox discipline.
- No malware-analysis content: the 14-entry morluto Malware analysis
  section belongs to a separate toolkit.
- No total AOT/native deobfuscation promise; coverage limits are stated.
- No vendored hooks, commands, or scripts (protocol-only toolkit).
- No commits/pushes from the implementing agent — diff goes to controller
  integration / human review.

## Success criteria

- `validate-skills.py` passes for all 35 SKILL.md files
- `check-skills-catalog.py` passes (package.json lists the 35 skills)
- `marketplace_versioning.py sync` shows no drift for the plugin
- Inventory reconciles: 213 total, per-section counts as in the source README
- `openspec validate` passes for this change (if CLI available)
