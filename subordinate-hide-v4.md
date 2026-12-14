# Subordinate — hide-and-seek-toolkit v4 restructure

## Repo and goal
- Repo worktree (your cwd): `/home/kvttvrsis/Documentos/GitHub/chimeranext/better-toolkits/.agents/worktrees/hide-and-seek-toolkit` (branch `hide-and-seek-toolkit`).
- Goal: restructure the existing monolithic scaffold (`toolkits/hide-and-seek-toolkit/` with ONE skill `hide-and-seek`) into the approved v4 taxonomy below: **35 flat skills**, one concern each, name pattern `<group>-<verb>-<object>`, each with a thin `SKILL.md` shim + `references/<skill>/protocol.md` (SSS pattern used by other toolkits, e.g. `toolkits/ux-research-toolkit/`).

## Read first (in order)
1. `toolkits/hide-and-seek-toolkit/references/hide-and-seek/protocol.md` (262 lines, the old monolith — EXTRACT its content, do not lose it; §6 is the annotated bibliography of 10 personally-read sources).
2. `toolkits/hide-and-seek-toolkit/README.md`, `skills/hide-and-seek/SKILL.md`, `package.json`, `.claude-plugin/plugin.json`.
3. An existing mature skill for format: `toolkits/ux-research-toolkit/skills/service-blueprint/SKILL.md` + its `references/service-blueprint/protocol.md`.
4. `/tmp/opencode/awesome-re.md` — local copy of morluto/awesome-reverse-engineering README. Inventory source for tool tables. Count check: 213 entries excluding Contents bullets and EXCLUDING the whole "Malware analysis" section (14 entries belong to a separate toolkit; do not include them anywhere except a one-line exclusion note).
5. `openspec/changes/2026-12-13-hide-and-seek-toolkit/` (proposal/design/spec/tasks) — update to v4.

## Taxonomy v4 (35 skills; group-verb-object names are final)

Foundation/identify:
- `identify-artifact-format-capabilities-and-mitigations` — morluto "File identification and triage" (10): capa, checksec, Detect It Easy, FLOSS, hexvero, LIEF, Malcat, PE-bear, pefile, pestudio. FLOSS cross-ref to static-recover.
- `parse-byte-structures-with-templates` — "File formats" (11): 010 Editor, Construct, CyberChef, Hex Fiend, Hex Harbinger, Hex Viewer for VS Code, ImHex, Kaitai Struct, pyelftools, Resource Cracker, Struct Smith.

Static:
- `static-decompile-native-binaries` — "Native analysis" (14): Binary Ninja, Cutter, Decompiler Explorer, Fission, Ghidra, IDA, radare2, REDasm, RESX, RetDec, rev.ng, Rizin, Rubber Room, Windissect. Access refs: Binary Ninja/Ghidra/IDA/radare2 MCP servers, Gepetto.
- `static-recover-control-flow` — PERSONAL sources only (no morluto primary): Ferib IAT trampolines + Deflow opaque branches; SBA Research branching functions/gadgets (Collberg potency/resilience/cost). Deep protocol from old monolith §1/§3.
- `static-diff-binary-versions` — "Binary diffing and patch analysis" (4): BinDiff, Binlex, Diaphora, ghidriff.
- `static-unpack-web-code` — web part: webcrack, WABT, wasm-tools.

Debug/dynamic:
- `debug-step-through-running-code` — "Debuggers" (7): GDB, GEF, LLDB, pwndbg, rr, WinDbg, x64dbg. Access ref: WinDbg MCP.
- `dynamic-trace-runtime-events` — observe layer of "Dynamic instrumentation and tracing" (11): assign by description (strace, bpftrace, uftrace, TinyTracer…).
- `dynamic-instrument-running-code` — modify/inject layer (Frida, r2frida, Intel Pin, DynamoRIO, QBDI…).
- `dynamic-dump-and-rebuild-running-processes` — from "Deobfuscation and anti-analysis": PE-sieve, Scylla, HollowsHunter.
- `dynamic-neutralize-anti-debug-and-anti-vm-checks` — ScyllaHide, Al-Khaser. (de4dot goes to managed-bytecode skill, archived-2020 note.)

Formal/emulate:
- `formal-execute-symbolically-and-solve` — symbolic part of "Symbolic execution and formal analysis" (11): angr, KLEE, Triton, BINSEC, Miasm, Z3.
- `emulate-code-off-host` — emulation part: Qiling, Unicorn, flare-emu, PANDA, S2E.
- `formal-lift-instructions-to-ir` — "Instruction lifting and semantics" (6): BAP, Remill, Rewynth as core; Capstone/Zydis/Keystone as support references inside the protocol (they are disasm/asm libs, say so).

Platform:
- `platform-inspect-android-packages` — Android part of "Android and managed code" (13): Apktool, JADX, Androguard, MobSF, Medusa + OFFICIAL Android docs summarized below + access refs JADX-AI-MCP/jdx/Dex Explore/OpenDeviceDB as morluto describes them.
- `platform-decompile-managed-bytecode` — managed part: CFR, Vineflower, Recaf, dnSpyEx, ILSpy, AsmResolver, JEB, de4dot (archived 2020).
- `platform-analyze-apple-apps-and-binaries` — "iOS and macOS" (6): class-dump, Hopper, ipsw, LLDB scripts by Derek Selander, objection, pymobiledevice3.
- `platform-recover-dart-flutter-snapshots` — Blutter, r2flutter, reFlutter + PERSONAL case from monolith §2.4 (stealth_enum: extension types over HMAC ints, XORed names; Blutter pp.txt anchors). Deeper protocol.
- `platform-recover-go-runtime-metadata` — GoReSym, Redress.
- `platform-unpack-and-decompile-python-applications` — pycdc, PyLingual, pyinstxtractor, pyarmor-dump, xdis.
- `platform-decode-javascript-and-hermes-bytecode` — hermes-dec, Hermit, jscdec.
- `platform-intercept-web-and-app-traffic` — web part: Burp Suite, mitmproxy, HTTP Toolkit, Chrome DevTools (+ MCP ref), Wireshark, friTap.
- `protocol-decode-and-fuzz-message-formats` — Netzob, Protobuf Decoder, boofuzz, Scapy.

Domain firmware/hardware (firmware section = 22):
- `domain-extract-firmware-filesystems-and-modules` — Binwalk, unblob, UEFITool.
- `domain-emulate-firmware-with-device-models` — QEMU, FirmAE, Renode, HALucinator. avatar2 = cross-ref here and in debug skill (coordinator, no own skill).
- `domain-analyze-and-repack-firmware-images` — OFRAK, FACT, EMBA, ripcord.
- `domain-flash-and-dump-chip-memory` — flashrom, esptool.
- `domain-debug-and-probe-on-chip-interfaces` — OpenOCD, Glasgow Interface Explorer.
- `domain-capture-and-decode-hardware-signals` — sigrok, Packetry, usb-rea.
- `domain-emulate-and-interact-with-external-devices` — Facedancer, Proxmark3.
- `domain-measure-side-channels-and-inject-faults` — ChipWhisperer (own skill: capture hardware + fault injection surface).

Domain games (12):
- `domain-extract-game-assets-and-resources` — AssetRipper, FModel, UModel, Source 2 Viewer, GDRE extraction part; vgmstream audio decode as a section.
- `domain-recover-game-code-and-metadata` — Cpp2IL, Il2CppDumper, Il2CppStudio; GDRE GDScript decompilation part.
- `domain-inspect-live-game-memory` — Cheat Engine, ReClass.NET.
ReversePort = cross-ref in games skills (orchestrating CLI/MCP), no own skill.

Protect:
- `protect-design-obfuscation-and-verify-builds` — PERSONAL sources: PreEmptive 8 transforms + 3 runtime defenses, Guardsquare (renaming irreversible, strings runtime-only, DexGuard layers), SBA metrics, Elastic anti-LLM variants as design constraints, stealth_enum selective-use limits. Build the deep protocol from the monolith §1/§3 and §6 sources [S2][S4][S5][S6][S8][S9].

Unassigned morluto entries (tag honestly in inventory): Heimdall, WhatsABI, RES, re-audit, ReverseAI — "reference, no own skill in v4" with the morluto one-liner.

## Official Android docs (already read by controller; fold into `platform-inspect-android-packages`)
- adb: client/server(port 5037)/daemon; `devices -l`, `-s`, `install-multiple` (splits), `forward tcp:`, `pull/push`, `shell am/pm` (`pm list packages -i` shows installer), Wi-Fi pairing.
- apkanalyzer: `apk summary/file-size/features/compare`, `files`, `manifest print/permissions/min-sdk/target-sdk`, `dex references`, `dex packages --proguard-mappings/--seeds/--usages`, `dex code` (smali), `resources`.
- apksigner: `sign`/`verify --print-certs`, schemes v1-v4 (.idsig), zipalign BEFORE signing; any later change invalidates.
- avdmanager: DEPRECATED; AVDs now via Android CLI `android emulator create|remove`.
- agents (Android CLI): agent = LLM + harness (foundation/capabilities/execution); skills loaded on demand, one procedure per skill; tools via MCP/CLI; deterministic hooks; subagent for self-contained subtasks. Use as the "agent access surface" rationale in protocols.

## Deliverables (in this worktree only)
1. Delete `skills/hide-and-seek/` and `references/hide-and-seek/` AFTER extraction.
2. For each of the 35 skills: `skills/<name>/SKILL.md` (thin shim: YAML frontmatter `name` + rich `description` with "Use when..." + triggers incl. Spanish variants where natural; body = link to protocol + 1-2 line scope/safety note) and `references/<name>/protocol.md`.
   Protocol shape (concise, evidence-backed): Purpose (verb/object) · When to use / when not · Agent workflow (numbered, tool-first, headless/CLI/MCP preference; flag GUI-only tools honestly as GUI) · Tool table (tool — morluto/personal-source one-liner — agent surface: CLI/headless/MCP/GUI/library) · Evidence to record · Limits · Cross-references. Deepen `protect-…`, `static-recover-control-flow`, `platform-recover-dart-flutter-snapshots`, `platform-inspect-android-packages`; the rest are complete routing protocols, not stubs.
   Efficiency allowed: generate repetitive files with a throwaway Python script under /tmp, then hand-polish the deep ones. The script is not committed.
3. Rewrite `toolkits/hide-and-seek-toolkit/README.md`: taxonomy index grouped by prefix (identify/parse/static/debug/dynamic/formal/emulate/platform/protocol/domain/protect), when-to-use, authorization gate, layout, exclusion note (malware = separate toolkit), sources pointer.
4. `references/bibliography.md` — the 10 personal sources from monolith §6, preserved faithfully (incl. the SentinelOne 429-not-reached note as recorded there).
5. `references/morluto-inventory.md` — ALL 213 in-scope entries: section · tool · assigned skill (or "reference") · agent surface. Counts must reconcile: 213 total; per-section counts as in the README.
6. `references/foundations.md` — Learning (17) + Practice and communities (8) + Related lists (11); malware-tagged learning entries (Practical Malware Analysis, Malware Analysis Training, Malware Unicorn RE101) marked "excluded to malware-analysis-toolkit".
7. Update `openspec/changes/2026-12-13-hide-and-seek-toolkit/` (proposal/design/spec/tasks) to the v4 taxonomy: spec lists the 35 skills as requirements; tasks check off restructure steps. Keep the change id.
8. Keep existing registrations (`.claude-plugin/marketplace.json`, `apps/web/src/data/toolkits.json`, `apps/web/src/lib/toolkits.ts`, `package.json`, plugin.json) consistent; adjust descriptions only if they contradict v4.
9. Validation: locate repo validators (search `scripts/` for skills/catalog/marketplace/openspec validation entry points) and run the relevant ones (e.g. skill validation, catalog check, marketplace versioning sync if applicable, openspec validate for this change if CLI exists). Save combined logs in the worktree using the allowed combined-log form; never discard stderr.
10. Write evidence to `evidence-hide-v4.md` in THIS worktree root: files created/deleted, validation commands + results (exact), inventory count reconciliation, remaining uncertainty. Do NOT commit, push, or open PRs — controller integrates. Do NOT dispatch subagents. Do NOT edit files outside this worktree, and do not touch the other tab/session or any CCCBR/phone material (out of scope entirely).

## Stopping conditions
Stop and report in evidence file if: a morluto section count does not reconcile; the monolith §6 cannot be located/preserved; a validator contradicts the flat-skill pattern; or any instruction here conflicts with repo conventions you can cite. Never invent tool capabilities beyond morluto descriptions + the 10 personal sources.
