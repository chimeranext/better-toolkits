# Hide & Seek Toolkit

[![Version](https://img.shields.io/badge/version-0.1.0-blue)](.claude-plugin/plugin.json) [![License: BSL-1.1](https://img.shields.io/badge/license-BSL--1.1-important)](.claude-plugin/plugin.json)

Authorized reverse engineering of protected artifacts, and the design of
protection for your own builds — **35 flat skills**, one concern each,
named `<group>-<verb>-<object>`. Every claim traces to the morluto/
awesome-reverse-engineering inventory (213 in-scope entries) or to the 10
personally-read sources preserved in `references/bibliography.md`.

> **Exclusion:** the morluto "Malware analysis" section (14 entries) belongs
> to a separate malware-analysis toolkit and appears nowhere here except
> this note. Malware-tagged learning entries are marked as excluded in
> `references/foundations.md`.

## Authorization gate (read first)

- This toolkit is for software you own, wrote, or hold **written
  authorization** to analyze (defensive QA, interoperability, CTF/lab
  targets, your own protected builds).
- Dynamic execution only in an isolated, disposable sandbox with no
  production credentials; never execute untrusted samples on a workstation.
- Obfuscation is a cost-raising measure, never a security boundary: it
  delays analysis but cannot prevent it, and never substitutes for
  server-side authorization or secure design. Do not use these techniques
  to remove licensing/tamper protections from third-party software.

## When to use it

- Triaging an unknown artifact (format, packer, capabilities, mitigations,
  strings) before opening a decompiler.
- Decompiling, diffing, unpacking, tracing, instrumenting, emulating, or
  symbolically executing an authorized binary/bundle/app/firmware/game.
- Analyzing platform runtimes: Android, .NET/Java managed bytecode,
  iOS/macOS, Dart/Flutter AOT, Go, Python, Hermes/V8 bytecode.
- Intercepting traffic or decoding/fuzzing a proprietary protocol.
- Extracting/emulating firmware, probing chips/buses, capturing signals,
  measuring side channels — on hardware you own.
- Designing protection for your own release and verifying what an
  authorized seek pass can still recover (`protect-…`).

## Taxonomy (35 skills)

Each skill is `skills/<name>/SKILL.md` (thin shim) +
`references/<name>/protocol.md` (SSOT). Grouped by prefix:

### identify / parse (2)

- `identify-artifact-format-capabilities-and-mitigations` — triage: format,
  capabilities (capa), ELF mitigations (checksec), FLOSS strings, LIEF/pefile.
- `parse-byte-structures-with-templates` — binary templates/schemas
  (ImHex, Kaitai Struct, Construct, pyelftools, …).

### static (4)

- `static-decompile-native-binaries` — Ghidra/IDA/Binary Ninja/radare2/…
  (headless/CLI/MCP first; GUI flagged) + MCP access refs, Gepetto.
- `static-recover-control-flow` — Ferib IAT trampolines + Deflow opaque
  branches; SBA branching functions (personal sources, deep protocol).
- `static-diff-binary-versions` — BinDiff, Binlex, Diaphora, ghidriff.
- `static-unpack-web-code` — webcrack, WABT, wasm-tools.

### debug / dynamic (5)

- `debug-step-through-running-code` — GDB/GEF/LLDB/pwndbg/rr/WinDbg/x64dbg
  (+ WinDbg MCP access ref).
- `dynamic-trace-runtime-events` — observe: strace, bpftrace, uftrace,
  TinyTracer, Sysinternals, System Informer.
- `dynamic-instrument-running-code` — modify/inject: Frida, r2frida,
  Intel Pin, DynamoRIO, QBDI.
- `dynamic-dump-and-rebuild-running-processes` — PE-sieve, Scylla,
  HollowsHunter.
- `dynamic-neutralize-anti-debug-and-anti-vm-checks` — ScyllaHide, Al-Khaser
  (authorized lab only).

### formal / emulate (3)

- `formal-execute-symbolically-and-solve` — angr, KLEE, Triton, BINSEC,
  Miasm, Z3.
- `emulate-code-off-host` — Qiling, Unicorn, flare-emu, PANDA, S2E.
- `formal-lift-instructions-to-ir` — BAP, Remill, Rewynth (core);
  Capstone/Zydis/Keystone as support references (disasm/asm libraries).

### platform (8)

- `platform-inspect-android-packages` — Apktool, JADX, Androguard, MobSF,
  Medusa, MASTG + official adb/apkanalyzer/apksigner/Android CLI (deep
  protocol) + JADX-AI-MCP/jdx/Dex Explore/OpenDeviceDB access refs.
- `platform-decompile-managed-bytecode` — CFR, Vineflower, Recaf, dnSpyEx,
  ILSpy, AsmResolver, JEB, de4dot (archived 2020).
- `platform-analyze-apple-apps-and-binaries` — class-dump, Hopper, ipsw,
  Selander LLDB scripts, objection, pymobiledevice3.
- `platform-recover-dart-flutter-snapshots` — Blutter, r2flutter,
  reFlutter + `stealth_enum` case (deep protocol).
- `platform-recover-go-runtime-metadata` — GoReSym, Redress.
- `platform-unpack-and-decompile-python-applications` — pycdc, PyLingual,
  pyinstxtractor, pyarmor-dump, xdis.
- `platform-decode-javascript-and-hermes-bytecode` — hermes-dec, Hermit, jscdec.
- `platform-intercept-web-and-app-traffic` — Burp Suite, mitmproxy,
  HTTP Toolkit, Chrome DevTools (+ MCP), Wireshark, friTap.

### protocol (1)

- `protocol-decode-and-fuzz-message-formats` — Netzob, Protobuf Decoder,
  boofuzz, Scapy.

### domain — firmware/hardware (8)

- `domain-extract-firmware-filesystems-and-modules` — Binwalk, unblob, UEFITool.
- `domain-emulate-firmware-with-device-models` — QEMU, FirmAE, Renode,
  HALucinator (+ avatar2 cross-ref, no own skill).
- `domain-analyze-and-repack-firmware-images` — OFRAK, FACT, EMBA, ripcord.
- `domain-flash-and-dump-chip-memory` — flashrom, esptool.
- `domain-debug-and-probe-on-chip-interfaces` — OpenOCD, Glasgow.
- `domain-capture-and-decode-hardware-signals` — sigrok, Packetry, usb-rea.
- `domain-emulate-and-interact-with-external-devices` — Facedancer, Proxmark3.
- `domain-measure-side-channels-and-inject-faults` — ChipWhisperer.

### domain — games (3)

- `domain-extract-game-assets-and-resources` — AssetRipper, FModel, UModel,
  Source 2 Viewer, GDRE (extraction part), vgmstream audio section
  (+ ReversePort cross-ref, no own skill).
- `domain-recover-game-code-and-metadata` — Cpp2IL, Il2CppDumper,
  Il2CppStudio, GDRE (GDScript part) (+ ReversePort cross-ref).
- `domain-inspect-live-game-memory` — Cheat Engine, ReClass.NET.

### protect (1)

- `protect-design-obfuscation-and-verify-builds` — hide taxonomy H1–H10,
  PreEmptive 8+3, Guardsquare empirical behavior, SBA metrics, Elastic
  anti-LLM constraints, `stealth_enum` selective limits (deep protocol).

Honestly unassigned in v4 (reference rows in the inventory, no own skill):
Heimdall, WhatsABI, RES, re-audit, ReverseAI. avatar2 and ReversePort are
cross-references inside the firmware/debug and games skills respectively.

## Layout

- `skills/<name>/SKILL.md` ×35 — thin shims (name + trigger-rich
  description + protocol link + safety note).
- `references/<name>/protocol.md` ×35 — protocol SSOTs: purpose,
  when/when-not, agent workflow, tool table (morluto/personal one-liners
  with agent surface), evidence, limits, cross-references. Deep protocols:
  `protect-…`, `static-recover-control-flow`,
  `platform-recover-dart-flutter-snapshots`,
  `platform-inspect-android-packages`.
- `references/morluto-inventory.md` — all **213** in-scope morluto entries
  (section · tool · assigned skill · agent surface) with count reconciliation.
- `references/foundations.md` — Learning (17) + Practice and communities (8)
  + Related lists (11).
- `references/bibliography.md` — the 10 personal sources, preserved from
  the original monolith §6.
- `.claude-plugin/plugin.json`, `package.json` (skills catalog: 35 skills).

## Sources

- morluto/awesome-reverse-engineering README — tool inventory and
  one-liners (213 in-scope entries; malware section excluded, see above).
  Full assignment: `references/morluto-inventory.md`.
- 10 personally-read sources (fetched 2026-12-13), annotated in
  `references/bibliography.md`. One source (SentinelOne [S3]) returned
  HTTP 429 and is recorded there as not reached — no claim rests on it.
- Official Android documentation, folded into
  `platform-inspect-android-packages` (adb, apkanalyzer, apksigner,
  Android CLI agents/AVDs).
