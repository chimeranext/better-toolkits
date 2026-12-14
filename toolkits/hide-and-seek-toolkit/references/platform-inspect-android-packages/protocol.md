# Skill `platform-inspect-android-packages` — protocol SSOT

## Purpose

Inspect Android packages (resources/Smali, DEX, manifest/permissions,
signing) and authorized runtime behavior. Deep protocol: morluto tool
rows + Guardsquare empirical behavior [S5] + the official Android SDK
tools (adb, apkanalyzer, apksigner, Android CLI) folded in below.

## Authorization gate

Only apps/devices you own or hold written permission to analyze.
Runtime instrumentation (Frida-based Medusa/objection) only on authorized
devices/emulators. Obfuscation raises analysis cost; it is never a
security boundary [S4][S5][S9].

## When to use / when not

**Use when:** triaging/reversing your own APK: contents, declared
permissions/components, code/data flow, and what survives obfuscation.

**When not:** treating automated reports (MobSF) as verdicts; runtime
hooking on devices/apps you do not own; expecting original names/strings
back from an obfuscated build (see Limits).

## Signals (monolith §2.2)

DEX present but identifiers are single glyphs, string-decryptor stubs
with byte arrays, dispatcher loops in the CFG, decompiler exceptions.
Guardsquare [S5]: under renaming/string-encryption/control-flow,
decompiled APKs show unrecoverable names (only guessable), encrypted
strings invisible statically, scrambled CFGs — rename-by-evidence only.

## Official Android SDK tools (folded in from official docs)

These are SDK tools, not morluto-inventory entries; commands summarized
from the official documentation as read by the controller.

### adb (Android Debug Bridge)

Client/server/daemon model (server on port 5037). Key agent-usable
surface: `adb devices -l` (list with product/model/device details),
`-s <serial>` targeting, `install-multiple` for split APKs,
`forward tcp:` port forwarding, `pull`/`push`, and `shell` with
`am`/`pm` — including `pm list packages -i` (shows installer). Wi-Fi
pairing for wireless targets. Prefer adb scripts/headless sessions;
record serial + Android version per finding.

### apkanalyzer

`apk summary`, `file-size`, `features`, `compare` (build-vs-build),
`files`, `manifest print`, `manifest permissions`, `min-sdk`,
`target-sdk`; `dex references`, `dex packages` with
`--proguard-mappings`/`--seeds`/`--usages`, `dex code` (smali output),
and `resources` inspection. This is the deterministic headless spine
for questions like "what permissions, what min/target SDK, which
packages changed between builds, what does this DEX reference".

### apksigner (+ zipalign ordering)

`sign` / `verify --print-certs`; signing schemes v1–v4 (v4 uses the
`.idsig` sidecar). **zipalign BEFORE signing; any later change
invalidates the signature.** Apktool-rebuilt APKs must be re-aligned,
re-signed, and re-verified before install — record the cert printout as
evidence of the derived APK's identity (it differs from the original).

### Android CLI / AVDs

`avdmanager` is **DEPRECATED**; AVDs are now created/removed via the
Android CLI: `android emulator create|remove`. Do not script
avdmanager for new automation.

### Agent access surface rationale (Android CLI agents)

An "agent" = LLM + harness (foundation/capabilities/execution): skills
loaded on demand, one procedure per skill; tools reached via MCP/CLI;
deterministic hooks for repeatable gates; subagents for self-contained
subtasks. That is exactly this toolkit's shape: thin `SKILL.md` shims +
protocol SSOTs, morluto access refs via MCP where available, and
headless CLI (adb/apkanalyzer/CLI decompilers) preferred over GUI steps.

## Agent workflow

1. **Authorize and scope** (app + device/emulator); inventory APK hash,
   package/signing identity (`apksigner verify --print-certs`),
   min/target SDK (`apkanalyzer`).
2. **Automated first pass:** MobSF static/dynamic report (web UI + REST
   API) and Androguard (Python bytecode/call relationships) headlessly;
   treat heuristics as candidates.
3. **Deterministic SDK pass:** apkanalyzer summary/manifest/dex
   (references, packages with mappings/seeds/usages, smali, resources)
   and adb device/package state (`devices -l`, `pm list packages -i`).
4. **Decode on a copy:** Apktool (resources + Smali, rebuildable) and
   JADX (GUI or CLI — prefer CLI; DEX decompiler) at feature level;
   OWASP MASTG as the technique checklist. Rebuilds: zipalign → sign →
   verify, in that order.
5. **Runtime (authorized device/emulator only):** Medusa (Frida-based;
   documented Linux/macOS hosts, limited Windows) / objection patterns;
   record device + Android version + Frida prerequisites.
6. **Agent access refs:** JADX-AI-MCP (AI clients → JADX), jdx (inspect
   JVM jars without loading: members, labelled bodies, usages, call
   graphs, API diffs; JDK 21+), Dex Explore (DB column/joins profiling;
   heuristic PII; uv + Python 3.11+), OpenDeviceDB (find upstream
   device projects by model/FCC/USB vid:pid via MCP; experimental,
   imported-record quality varies). Confirm MCP conclusions against
   decompiled/runtime evidence.

## Tool table

| Tool | Description (morluto one-liner) | Agent surface |
| --- | --- | --- |
| Apktool | Decodes Android resources and Smali code, and rebuilds APKs after edits. | CLI (decode/rebuild) |
| JADX | Android DEX decompiler with code navigation and search in a graphical interface or CLI. | GUI or CLI |
| Androguard | Python tooling for analyzing Android applications, bytecode, and call relationships. | library/tool (Python) |
| MobSF | Automated static and dynamic analysis of Android, iOS, and Windows mobile apps, with a web interface and REST API. | web interface + REST API |
| Medusa | Frida-based modular mobile runtime-analysis framework; documented hosts are Linux and macOS, with limited Windows functionality and target-side instrumentation prerequisites. | runtime framework (Frida-based) |
| OWASP MASTG | Mobile security testing guidance with Android and iOS reverse-engineering techniques. | reference guidance (not a tool) |
| JADX-AI-MCP (access ref) | Connects AI clients to JADX for Android application analysis. | MCP server |
| jdx (access ref) | CLI and MCP server for inspecting JVM jars without loading them: members, method bodies labelled source/Vineflower, usages, call graphs and API diffs; requires JDK 21+. | CLI + MCP server |
| Dex Explore by Exmergo (access ref) | Read-only database-exploration skill that profiles columns, infers candidate keys and row grain, and probes candidate joins; PII flags are heuristic, and execution requires uv and Python 3.11+. | agent skill |
| OpenDeviceDB (access ref) | Experimental device-support registry with an MCP server for finding upstream protocol and firmware projects by model, FCC ID, or USB vid:pid; the npm server requires Node.js 20+, imported record quality varies, and claims/findings require a local checkout and pull request for public inclusion. | MCP server + registry |
| adb (official SDK) | Client/server (port 5037)/daemon; `devices -l`, `-s`, `install-multiple`, `forward tcp:`, `pull`/`push`, `shell am/pm`. | CLI |
| apkanalyzer (official SDK) | `apk summary/file-size/features/compare`, `files`, `manifest print/permissions/min-sdk/target-sdk`, `dex references`, `dex packages --proguard-mappings/--seeds/--usages`, `dex code`, `resources`. | CLI |
| apksigner (official SDK) | `sign`/`verify --print-certs`; schemes v1–v4 (`.idsig`); zipalign BEFORE signing. | CLI |
| Android CLI emulator (official) | `android emulator create\|remove` replaces deprecated `avdmanager`. | CLI |

## Evidence to record

- APK hash, `apkanalyzer` summary/manifest output, apksigner `--print-certs` output (original and any derived APK separately).
- MobSF/Androguard report files; Apktool/JADX trees on copies with derived-APK lineage (zipalign/sign/verify steps).
- adb target serial, device/Android version, installer (`pm list packages -i`) for runtime findings.

## Limits

- Obfuscated names/strings may be unrecoverable [S5]; multi-layer
  hardening covers code/resources/assets/manifest [S5].
- Version/host prerequisites: Medusa Linux/macOS hosts (limited
  Windows); JEB/MCP edition variance (via managed-bytecode skill);
  Dex Explore heuristic PII; OpenDeviceDB imported-record quality.
- Derived APKs are new artifacts: original signatures never survive
  rebuild+resign.

## Cross-references

[`platform-decompile-managed-bytecode`](../platform-decompile-managed-bytecode/protocol.md);
[`dynamic-instrument-running-code`](../dynamic-instrument-running-code/protocol.md);
[`platform-intercept-web-and-app-traffic`](../platform-intercept-web-and-app-traffic/protocol.md);
[`identify-artifact-format-capabilities-and-mitigations`](../identify-artifact-format-capabilities-and-mitigations/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/platform-inspect-android-packages/protocol.md`](../../references/platform-inspect-android-packages/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
