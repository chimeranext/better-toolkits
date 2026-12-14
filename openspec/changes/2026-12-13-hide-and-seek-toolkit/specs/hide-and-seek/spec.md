# hide-and-seek Specification

## Purpose

35 flat skills (`<group>-<verb>-<object>`) for authorized reverse
engineering of protected artifacts and protection design, built from
the morluto/awesome-reverse-engineering inventory (213 in-scope
entries; Malware analysis section excluded to a separate toolkit)
and 10 personally-read sources.

## ADDED Requirements

### Requirement: `identify-artifact-format-capabilities-and-mitigations`

The toolkit SHALL provide the `identify-artifact-format-capabilities-and-mitigations` skill. Identify what an artifact is (format, compiler/packer, capabilities, hardening mitigations, embedded strings) before any deeper analysis. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/identify-artifact-format-capabilities-and-mitigations/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `identify-artifact-format-capabilities-and-mitigations` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/identify-artifact-format-capabilities-and-mitigations/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `parse-byte-structures-with-templates`

The toolkit SHALL provide the `parse-byte-structures-with-templates` skill. Parse byte structures with templates/schemas (offsets, fields, nested formats) instead of eyeballing hex. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/parse-byte-structures-with-templates/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `parse-byte-structures-with-templates` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/parse-byte-structures-with-templates/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `static-decompile-native-binaries`

The toolkit SHALL provide the `static-decompile-native-binaries` skill. Decompile/disassemble native binaries (PE/ELF/Mach-O and others in the source index) and expose that analysis to agents headlessly where possible. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/static-decompile-native-binaries/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `static-decompile-native-binaries` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/static-decompile-native-binaries/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `static-recover-control-flow`

The toolkit SHALL provide the `static-recover-control-flow` skill. Recover readable control flow from native code hardened with import trampolines (H4), opaque branches / overlapping instructions (H3), and history-dependent branching functions/gadgets (H8). Deep protocol from the personal sources [S2] Ferib and [S8] SBA Research (monolith §1/§3); no morluto primary tool list. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/static-recover-control-flow/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `static-recover-control-flow` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/static-recover-control-flow/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `static-diff-binary-versions`

The toolkit SHALL provide the `static-diff-binary-versions` skill. Diff two builds of a binary and transfer analysis between versions (similar functions, patch changes). The
skill SHALL be a thin `SKILL.md` shim plus a
`references/static-diff-binary-versions/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `static-diff-binary-versions` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/static-diff-binary-versions/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `static-unpack-web-code`

The toolkit SHALL provide the `static-unpack-web-code` skill. Unpack/deobfuscate web code (JS bundles and WebAssembly modules) into inspectable form. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/static-unpack-web-code/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `static-unpack-web-code` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/static-unpack-web-code/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `debug-step-through-running-code`

The toolkit SHALL provide the `debug-step-through-running-code` skill. Step through running code with a debugger (breakpoints, registers/memory, record-replay, crash dumps) on authorized targets. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/debug-step-through-running-code/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `debug-step-through-running-code` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/debug-step-through-running-code/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `dynamic-trace-runtime-events`

The toolkit SHALL provide the `dynamic-trace-runtime-events` skill. Observe a running program without modifying it (syscalls, function calls, kernel/user probes, Windows activity). The
skill SHALL be a thin `SKILL.md` shim plus a
`references/dynamic-trace-runtime-events/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `dynamic-trace-runtime-events` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/dynamic-trace-runtime-events/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `dynamic-instrument-running-code`

The toolkit SHALL provide the `dynamic-instrument-running-code` skill. Modify/inject into a running program through dynamic binary instrumentation (trace calls, inspect data, hook/change behavior) on authorized targets. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/dynamic-instrument-running-code/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `dynamic-instrument-running-code` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/dynamic-instrument-running-code/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `dynamic-dump-and-rebuild-running-processes`

The toolkit SHALL provide the `dynamic-dump-and-rebuild-running-processes` skill. Dump a running (possibly packed/obfuscated) process and rebuild its import table so the dumped image can be analyzed like a normal PE. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/dynamic-dump-and-rebuild-running-processes/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `dynamic-dump-and-rebuild-running-processes` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/dynamic-dump-and-rebuild-running-processes/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `dynamic-neutralize-anti-debug-and-anti-vm-checks`

The toolkit SHALL provide the `dynamic-neutralize-anti-debug-and-anti-vm-checks` skill. Understand and, in an authorized lab, neutralize anti-debug / anti-VM / anti-hook checks that block your own analysis. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/dynamic-neutralize-anti-debug-and-anti-vm-checks/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `dynamic-neutralize-anti-debug-and-anti-vm-checks` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/dynamic-neutralize-anti-debug-and-anti-vm-checks/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `formal-execute-symbolically-and-solve`

The toolkit SHALL provide the `formal-execute-symbolically-and-solve` skill. Execute code symbolically and solve constraints (path exploration, test-input generation, SMT solving) to answer reachability/input questions. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/formal-execute-symbolically-and-solve/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `formal-execute-symbolically-and-solve` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/formal-execute-symbolically-and-solve/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `emulate-code-off-host`

The toolkit SHALL provide the `emulate-code-off-host` skill. Emulate code off-host (CPU/OS models, whole-system record/replay) when the real platform is unavailable, unsafe, or too slow to step through. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/emulate-code-off-host/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `emulate-code-off-host` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/emulate-code-off-host/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `formal-lift-instructions-to-ir`

The toolkit SHALL provide the `formal-lift-instructions-to-ir` skill. Lift instructions to an intermediate representation (IR/LLVM bitcode) and reason about semantics, instead of patching at the assembly level. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/formal-lift-instructions-to-ir/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `formal-lift-instructions-to-ir` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/formal-lift-instructions-to-ir/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `platform-inspect-android-packages`

The toolkit SHALL provide the `platform-inspect-android-packages` skill. Inspect Android packages (resources/Smali, DEX, manifest/permissions, signing) and authorized runtime behavior. Deep protocol: morluto tool rows + Guardsquare empirical behavior [S5] + the official Android SDK tools (adb, apkanalyzer, apksigner, Android CLI) folded in below. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/platform-inspect-android-packages/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `platform-inspect-android-packages` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/platform-inspect-android-packages/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `platform-decompile-managed-bytecode`

The toolkit SHALL provide the `platform-decompile-managed-bytecode` skill. Decompile managed bytecode (.NET assemblies, Java/Kotlin/JVM jars/classes) to readable source on artifacts you own/are authorized to analyze. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/platform-decompile-managed-bytecode/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `platform-decompile-managed-bytecode` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/platform-decompile-managed-bytecode/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `platform-analyze-apple-apps-and-binaries`

The toolkit SHALL provide the `platform-analyze-apple-apps-and-binaries` skill. Analyze Apple-platform apps/binaries (iOS/macOS Mach-O, Objective-C/Swift metadata, firmware/dyld caches) on authorized targets/devices. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/platform-analyze-apple-apps-and-binaries/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `platform-analyze-apple-apps-and-binaries` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/platform-analyze-apple-apps-and-binaries/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `platform-recover-dart-flutter-snapshots`

The toolkit SHALL provide the `platform-recover-dart-flutter-snapshots` skill. Recover Dart/Flutter AOT snapshot metadata and object-pool anchors (enum and type names, constants, Frida templates) from Flutter binaries, and state honestly what obfuscation removed. Deep protocol from the monolith §2.4/§4 case (`stealth_enum`, personal sources [S9][S10]) plus the morluto tool rows (Blutter, r2flutter, reFlutter). The
skill SHALL be a thin `SKILL.md` shim plus a
`references/platform-recover-dart-flutter-snapshots/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `platform-recover-dart-flutter-snapshots` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/platform-recover-dart-flutter-snapshots/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `platform-recover-go-runtime-metadata`

The toolkit SHALL provide the `platform-recover-go-runtime-metadata` skill. Recover Go runtime metadata (function names, types, packages, build info) from Go binaries, including stripped ones. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/platform-recover-go-runtime-metadata/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `platform-recover-go-runtime-metadata` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/platform-recover-go-runtime-metadata/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `platform-unpack-and-decompile-python-applications`

The toolkit SHALL provide the `platform-unpack-and-decompile-python-applications` skill. Unpack and decompile Python applications (PyInstaller archives, .pyc bytecode, PyArmor-protected scripts) from authorized artifacts. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/platform-unpack-and-decompile-python-applications/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `platform-unpack-and-decompile-python-applications` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/platform-unpack-and-decompile-python-applications/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `platform-decode-javascript-and-hermes-bytecode`

The toolkit SHALL provide the `platform-decode-javascript-and-hermes-bytecode` skill. Decode JavaScript bytecode formats that are not plain JS text (React Native Hermes bytecode .hbc, V8 Bytenode/Electron .jsc snapshots). The
skill SHALL be a thin `SKILL.md` shim plus a
`references/platform-decode-javascript-and-hermes-bytecode/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `platform-decode-javascript-and-hermes-bytecode` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/platform-decode-javascript-and-hermes-bytecode/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `platform-intercept-web-and-app-traffic`

The toolkit SHALL provide the `platform-intercept-web-and-app-traffic` skill. Intercept and inspect web/app traffic (HTTP/WebSocket/TLS/plaintext) and browser runtime state on authorized targets. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/platform-intercept-web-and-app-traffic/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `platform-intercept-web-and-app-traffic` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/platform-intercept-web-and-app-traffic/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `protocol-decode-and-fuzz-message-formats`

The toolkit SHALL provide the `protocol-decode-and-fuzz-message-formats` skill. Decode and fuzz undocumented message formats and protocols (fields, wire types, state) from captures and live services you are authorized to test. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/protocol-decode-and-fuzz-message-formats/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `protocol-decode-and-fuzz-message-formats` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/protocol-decode-and-fuzz-message-formats/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-extract-firmware-filesystems-and-modules`

The toolkit SHALL provide the `domain-extract-firmware-filesystems-and-modules` skill. Extract filesystems, modules, and embedded content from firmware images (including nested archives and UEFI volumes). The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-extract-firmware-filesystems-and-modules/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-extract-firmware-filesystems-and-modules` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-extract-firmware-filesystems-and-modules/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-emulate-firmware-with-device-models`

The toolkit SHALL provide the `domain-emulate-firmware-with-device-models` skill. Emulate firmware with device/peripheral models (user-mode helpers to whole-system simulation) for authorized dynamic analysis. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-emulate-firmware-with-device-models/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-emulate-firmware-with-device-models` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-emulate-firmware-with-device-models/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-analyze-and-repack-firmware-images`

The toolkit SHALL provide the `domain-analyze-and-repack-firmware-images` skill. Analyze, compare, modify, and repack firmware images as engineered artifacts (unpack → analyze → rebuild with lineage). The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-analyze-and-repack-firmware-images/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-analyze-and-repack-firmware-images` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-analyze-and-repack-firmware-images/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-flash-and-dump-chip-memory`

The toolkit SHALL provide the `domain-flash-and-dump-chip-memory` skill. Read/write/verify flash chip memory and inspect Espressif firmware images (hardware-in-the-loop, authorized devices only). The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-flash-and-dump-chip-memory/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-flash-and-dump-chip-memory` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-flash-and-dump-chip-memory/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-debug-and-probe-on-chip-interfaces`

The toolkit SHALL provide the `domain-debug-and-probe-on-chip-interfaces` skill. Debug and probe on-chip hardware interfaces (SWD/JTAG and programmable digital buses) on authorized boards. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-debug-and-probe-on-chip-interfaces/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-debug-and-probe-on-chip-interfaces` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-debug-and-probe-on-chip-interfaces/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-capture-and-decode-hardware-signals`

The toolkit SHALL provide the `domain-capture-and-decode-hardware-signals` skill. Capture and decode hardware signals and USB traffic (logic analyzers, protocol decoders, USB 2.0 captures). The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-capture-and-decode-hardware-signals/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-capture-and-decode-hardware-signals` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-capture-and-decode-hardware-signals/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-emulate-and-interact-with-external-devices`

The toolkit SHALL provide the `domain-emulate-and-interact-with-external-devices` skill. Emulate/interact with external USB devices and RFID/NFC targets (device emulation, proxying, research clients) on authorized hardware. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-emulate-and-interact-with-external-devices/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-emulate-and-interact-with-external-devices` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-emulate-and-interact-with-external-devices/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-measure-side-channels-and-inject-faults`

The toolkit SHALL provide the `domain-measure-side-channels-and-inject-faults` skill. Measure side channels (power analysis traces) and inject faults (glitching) against authorized hardware targets. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-measure-side-channels-and-inject-faults/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-measure-side-channels-and-inject-faults` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-measure-side-channels-and-inject-faults/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-extract-game-assets-and-resources`

The toolkit SHALL provide the `domain-extract-game-assets-and-resources` skill. Extract game assets/resources from proprietary containers (Unity, Unreal, Source 2, Godot PCK) and decode game audio, on games you own/are authorized to mod or analyze. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-extract-game-assets-and-resources/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-extract-game-assets-and-resources` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-extract-game-assets-and-resources/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-recover-game-code-and-metadata`

The toolkit SHALL provide the `domain-recover-game-code-and-metadata` skill. Recover game code and metadata (Unity IL2CPP types/methods, Godot GDScript) into .NET assemblies/source-like form for authorized modding/analysis. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-recover-game-code-and-metadata/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-recover-game-code-and-metadata` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-recover-game-code-and-metadata/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `domain-inspect-live-game-memory`

The toolkit SHALL provide the `domain-inspect-live-game-memory` skill. Inspect live game-process memory (values, structures) for authorized modding/debugging of your own game/process. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/domain-inspect-live-game-memory/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `domain-inspect-live-game-memory` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/domain-inspect-live-game-memory/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: `protect-design-obfuscation-and-verify-builds`

The toolkit SHALL provide the `protect-design-obfuscation-and-verify-builds` skill. Design obfuscation/protection layers for your own builds (hide) and verify what an authorized seek pass can still recover from the protected artifact. This is the deep protocol built from the personal sources [S2][S4][S5][S6][S8][S9] (see `references/bibliography.md`); it has no morluto primary tool list. The
skill SHALL be a thin `SKILL.md` shim plus a
`references/protect-design-obfuscation-and-verify-builds/protocol.md` SSOT stating purpose,
when to use / when not, a tool-first agent workflow, a tool
table with agent surface, evidence to record, limits, and
cross-references.

#### Scenario: Skill triggers on its concern

- **WHEN** a user asks for the concern named by `protect-design-obfuscation-and-verify-builds` on an
  artifact they own or are authorized to analyze
- **THEN** the agent follows `references/protect-design-obfuscation-and-verify-builds/protocol.md`,
  records hash/tool/command evidence, and labels inference as inference

### Requirement: Authorization gate

Every skill SHALL state that seeking applies only to software the
user owns or is authorized to analyze, dynamic execution only in
isolated disposable sandboxes, and obfuscation is never a security
boundary.

#### Scenario: Unauthorized request

- **WHEN** a user asks to bypass a license or tamper check in third-party software
- **THEN** the agent declines that goal and offers the defensive alternative

### Requirement: Morluto inventory reconciliation

The toolkit SHALL provide `references/morluto-inventory.md` listing
all 213 in-scope morluto entries (section, tool, assigned skill,
agent surface) with per-section counts reconciling to the source
README, and SHALL exclude the 14-entry Malware analysis section to
a separate toolkit (noted, not listed).

#### Scenario: Reader audits coverage

- **WHEN** a reader questions whether a morluto tool was assigned
- **THEN** the inventory row names its section, skill (or honest
  reference tag), and agent surface

### Requirement: Foundations and exclusion note

The toolkit SHALL provide `references/foundations.md` (Learning 17 +
Practice and communities 8 + Related lists 11), marking malware-
tagged learning entries as excluded to malware-analysis-toolkit.

#### Scenario: Reader uses foundations

- **WHEN** a reader looks for learning or practice resources
- **THEN** the foundations file lists them with source descriptions and
  the malware-tagged learning exclusions marked

### Requirement: Annotated bibliography

The toolkit SHALL preserve the 10 personal sources in
`references/bibliography.md`, marking the SentinelOne source not
reached (HTTP 429) exactly as recorded, with no claim resting on it.

#### Scenario: Reader audits a personal-source claim

- **WHEN** a reader questions a statement sourced from [S2]–[S10]
- **THEN** the bibliography maps the claim to its source, or shows the
  source was unreachable and the claim rests elsewhere

