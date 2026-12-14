# Morluto inventory — all 213 in-scope entries

Source: morluto/awesome-reverse-engineering README (local copy `/tmp/opencode/awesome-re.md` at restructure time).
Scope: 213 entries = every `##` section entry except Contents bullets, the Start here navigation table, and the whole **Malware analysis** section (14 entries — excluded to the separate malware-analysis-toolkit; listed nowhere in this toolkit except this note).

## Count reconciliation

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
| **Total in scope** | **213** |

Check: 177 tool/access entries + 36 foundations (Learning 17 + Practice and communities 8 + Related lists 11) = 213. Malware analysis excluded: 14.

Unassigned morluto entries (honest tag: reference, no own skill in v4): Heimdall, WhatsABI, RES, re-audit, ReverseAI — with their morluto one-liners in the table below. ReversePort and avatar2 are cross-references in the games/firmware skills (no own skill). GDRE Tools is split by part across the two games skills (one inventory row).

## Inventory

| # | Section | Tool | Assigned skill | Agent surface |
| --- | --- | --- | --- | --- |
| 1 | Learning | Azeria Labs | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 2 | Learning | Compiler Explorer | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 3 | Learning | Corkami | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 4 | Learning | Corkami PoCs | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 5 | Learning | Hextree | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 6 | Learning | Malware Analysis Training | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 7 | Learning | Malware Unicorn RE101 | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 8 | Learning | Nightmare | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 9 | Learning | OpenSecurityTraining2 | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 10 | Learning | pwn.college | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 11 | Learning | Reverse Engineering by Kevin Thomas | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 12 | Learning | Reverse Engineering for Beginners | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 13 | Learning | RPISEC Modern Binary Exploitation | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 14 | Learning | Hacking the Xbox | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 15 | Learning | Practical Binary Analysis | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 16 | Learning | Practical Malware Analysis | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 17 | Learning | The Ghidra Book | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 18 | File identification and triage | capa | identify-artifact-format-capabilities-and-mitigations | CLI (headless) |
| 19 | File identification and triage | checksec | identify-artifact-format-capabilities-and-mitigations | CLI |
| 20 | File identification and triage | Detect It Easy | identify-artifact-format-capabilities-and-mitigations | application — verify GUI/CLI surface upstream |
| 21 | File identification and triage | FLOSS | identify-artifact-format-capabilities-and-mitigations | CLI (headless) |
| 22 | File identification and triage | hexvero | identify-artifact-format-capabilities-and-mitigations | CLI + MCP server + local web UI |
| 23 | File identification and triage | LIEF | identify-artifact-format-capabilities-and-mitigations | library (PE/ELF/Mach-O parse/modify) |
| 24 | File identification and triage | Malcat | identify-artifact-format-capabilities-and-mitigations | GUI (hex editor/disassembler; commercial, free Lite) |
| 25 | File identification and triage | PE-bear | identify-artifact-format-capabilities-and-mitigations | GUI (graphical PE viewer/editor) |
| 26 | File identification and triage | pefile | identify-artifact-format-capabilities-and-mitigations | library (Python) |
| 27 | File identification and triage | pestudio | identify-artifact-format-capabilities-and-mitigations | GUI application (commercial, free basic edition) |
| 28 | Native analysis | Binary Ninja | static-decompile-native-binaries | GUI + scripting APIs (commercial, free edition) |
| 29 | Native analysis | Cutter | static-decompile-native-binaries | GUI (built on Rizin) |
| 30 | Native analysis | Decompiler Explorer | static-decompile-native-binaries | web service |
| 31 | Native analysis | Fission | static-decompile-native-binaries | CLI (versioned JSON output) |
| 32 | Native analysis | Ghidra | static-decompile-native-binaries | GUI + headless |
| 33 | Native analysis | IDA | static-decompile-native-binaries | GUI (commercial, free edition) + plugin ecosystem |
| 34 | Native analysis | radare2 | static-decompile-native-binaries | CLI |
| 35 | Native analysis | REDasm | static-decompile-native-binaries | GUI |
| 36 | Native analysis | RESX | static-decompile-native-binaries | toolkit — verify CLI/library surface upstream |
| 37 | Native analysis | RetDec | static-decompile-native-binaries | CLI/tool (limited maintenance) |
| 38 | Native analysis | rev.ng | static-decompile-native-binaries | framework/tool (source builds) |
| 39 | Native analysis | Rizin | static-decompile-native-binaries | CLI + reusable libraries |
| 40 | Native analysis | Rubber Room | static-decompile-native-binaries | web application (browser, alpha) |
| 41 | Native analysis | Windissect | static-decompile-native-binaries | tool — verify CLI/library surface upstream |
| 42 | Debuggers | GDB | debug-step-through-running-code | CLI (scripting, remote debugging) |
| 43 | Debuggers | GEF | debug-step-through-running-code | CLI extension (GDB extension) |
| 44 | Debuggers | LLDB | debug-step-through-running-code | CLI debugger |
| 45 | Debuggers | pwndbg | debug-step-through-running-code | CLI extensions (debugger extensions) |
| 46 | Debuggers | rr | debug-step-through-running-code | CLI (record/replay) |
| 47 | Debuggers | WinDbg | debug-step-through-running-code | GUI/CLI debugger (Windows user/kernel, crash dumps, TTD) |
| 48 | Debuggers | x64dbg | debug-step-through-running-code | GUI (Windows user-mode debugger) |
| 49 | Dynamic instrumentation and tracing | bpftrace | dynamic-trace-runtime-events | CLI (eBPF tracing language) |
| 50 | Dynamic instrumentation and tracing | DynamoRIO | dynamic-instrument-running-code | framework/library (DBI platform) |
| 51 | Dynamic instrumentation and tracing | Frida | dynamic-instrument-running-code | library/CLI instrumentation (script injection) |
| 52 | Dynamic instrumentation and tracing | Intel Pin | dynamic-instrument-running-code | framework (closed source, free for any use) |
| 53 | Dynamic instrumentation and tracing | QBDI | dynamic-instrument-running-code | library/framework (C++/Python APIs) |
| 54 | Dynamic instrumentation and tracing | r2frida | dynamic-instrument-running-code | CLI plugin (radare2 plugin, requires Frida session) |
| 55 | Dynamic instrumentation and tracing | strace | dynamic-trace-runtime-events | CLI |
| 56 | Dynamic instrumentation and tracing | Sysinternals Suite | dynamic-trace-runtime-events | GUI/CLI utilities (Microsoft Sysinternals) |
| 57 | Dynamic instrumentation and tracing | System Informer | dynamic-trace-runtime-events | GUI |
| 58 | Dynamic instrumentation and tracing | TinyTracer | dynamic-trace-runtime-events | CLI tool via Intel Pin |
| 59 | Dynamic instrumentation and tracing | uftrace | dynamic-trace-runtime-events | CLI |
| 60 | Deobfuscation and anti-analysis | Al-Khaser | dynamic-neutralize-anti-debug-and-anti-vm-checks | proof-of-concept suite (exercises anti-analysis checks) |
| 61 | Deobfuscation and anti-analysis | de4dot | platform-decompile-managed-bytecode | CLI/tool (archived 2020, no longer updated) |
| 62 | Deobfuscation and anti-analysis | HollowsHunter | dynamic-dump-and-rebuild-running-processes | CLI/tool (Windows process scanner using PE-sieve) |
| 63 | Deobfuscation and anti-analysis | PE-sieve | dynamic-dump-and-rebuild-running-processes | CLI/tool (Windows process scanner/dumper) |
| 64 | Deobfuscation and anti-analysis | Scylla | dynamic-dump-and-rebuild-running-processes | GUI/tool (Windows import reconstruction) |
| 65 | Deobfuscation and anti-analysis | ScyllaHide | dynamic-neutralize-anti-debug-and-anti-vm-checks | plugin/library (x64dbg/OllyDbg/IDA integrations) |
| 66 | Android and managed code | Androguard | platform-inspect-android-packages | library/tool (Python) |
| 67 | Android and managed code | Apktool | platform-inspect-android-packages | CLI (decode/rebuild) |
| 68 | Android and managed code | AsmResolver | platform-decompile-managed-bytecode | library (.NET) |
| 69 | Android and managed code | CFR | platform-decompile-managed-bytecode | CLI/library (Java decompiler; Java runtime required) |
| 70 | Android and managed code | dnSpyEx | platform-decompile-managed-bytecode | GUI (.NET debugger/editor) |
| 71 | Android and managed code | ILSpy | platform-decompile-managed-bytecode | GUI + CLI |
| 72 | Android and managed code | JADX | platform-inspect-android-packages | GUI or CLI |
| 73 | Android and managed code | JEB | platform-decompile-managed-bytecode | GUI platform (commercial; MCP varies by version) |
| 74 | Android and managed code | Medusa | platform-inspect-android-packages | runtime framework (Frida-based; Linux/macOS hosts) |
| 75 | Android and managed code | MobSF | platform-inspect-android-packages | web interface + REST API |
| 76 | Android and managed code | OWASP MASTG | platform-inspect-android-packages | reference guidance (testing guide, not a tool) |
| 77 | Android and managed code | Recaf | platform-decompile-managed-bytecode | GUI application (Java bytecode environment) |
| 78 | Android and managed code | Vineflower | platform-decompile-managed-bytecode | CLI (Java decompiler; Java 17+) |
| 79 | iOS and macOS | class-dump | platform-analyze-apple-apps-and-binaries | CLI (unmaintained since 2019, no Swift) |
| 80 | iOS and macOS | Hopper | platform-analyze-apple-apps-and-binaries | GUI (commercial; LLDB/GDB debugging, scripting) |
| 81 | iOS and macOS | ipsw | platform-analyze-apple-apps-and-binaries | CLI (command-line toolkit) |
| 82 | iOS and macOS | LLDB scripts by Derek Selander | platform-analyze-apple-apps-and-binaries | CLI scripts (LLDB commands/Python helpers) |
| 83 | iOS and macOS | objection | platform-analyze-apple-apps-and-binaries | CLI toolkit (Frida-based) |
| 84 | iOS and macOS | pymobiledevice3 | platform-analyze-apple-apps-and-binaries | CLI + Python API |
| 85 | Language runtimes and packagers | Blutter | platform-recover-dart-flutter-snapshots | CLI/tool (AOT analysis) |
| 86 | Language runtimes and packagers | GoReSym | platform-recover-go-runtime-metadata | CLI/tool |
| 87 | Language runtimes and packagers | Heimdall | reference, no own skill in v4 | see morluto description — verify surface upstream |
| 88 | Language runtimes and packagers | hermes-dec | platform-decode-javascript-and-hermes-bytecode | CLI/tool (Hermes disassembly/decompilation) |
| 89 | Language runtimes and packagers | Hermit | platform-decode-javascript-and-hermes-bytecode | interactive toolkit (inspect/patch Hermes bytecode) |
| 90 | Language runtimes and packagers | jscdec | platform-decode-javascript-and-hermes-bytecode | tool (pure-JS V8 .jsc decompiler, Node.js 18+) |
| 91 | Language runtimes and packagers | pyarmor-dump | platform-unpack-and-decompile-python-applications | tool (experimental runtime extractor) |
| 92 | Language runtimes and packagers | pycdc | platform-unpack-and-decompile-python-applications | CLI/tool (.pyc disassembly/decompilation) |
| 93 | Language runtimes and packagers | pyinstxtractor | platform-unpack-and-decompile-python-applications | CLI script (extraction only; -ng fork uses xdis) |
| 94 | Language runtimes and packagers | PyLingual | platform-unpack-and-decompile-python-applications | tool (model-assisted; Python 3.12+, downloads models) |
| 95 | Language runtimes and packagers | r2flutter | platform-recover-dart-flutter-snapshots | CLI plugin (radare2 plugin + CLI) |
| 96 | Language runtimes and packagers | Redress | platform-recover-go-runtime-metadata | CLI/tool |
| 97 | Language runtimes and packagers | reFlutter | platform-recover-dart-flutter-snapshots | framework/tool (engine instrumentation) |
| 98 | Language runtimes and packagers | WhatsABI | reference, no own skill in v4 | see morluto description — verify surface upstream |
| 99 | Language runtimes and packagers | xdis | platform-unpack-and-decompile-python-applications | library/CLI (cross-version disassembler, GPL) |
| 100 | Web and protocols | boofuzz | protocol-decode-and-fuzz-message-formats | library/framework (Python) |
| 101 | Web and protocols | Burp Suite | platform-intercept-web-and-app-traffic | GUI (commercial, free Community Edition) |
| 102 | Web and protocols | Chrome DevTools | platform-intercept-web-and-app-traffic | GUI (browser tools) |
| 103 | Web and protocols | friTap | platform-intercept-web-and-app-traffic | tool (Frida-based TLS capture; Python 3.10+) |
| 104 | Web and protocols | HTTP Toolkit | platform-intercept-web-and-app-traffic | GUI (commercial, free open-source edition) |
| 105 | Web and protocols | mitmproxy | platform-intercept-web-and-app-traffic | CLI/interactive (Python scripts) |
| 106 | Web and protocols | Netzob | protocol-decode-and-fuzz-message-formats | library (Python protocol inference) |
| 107 | Web and protocols | Protobuf Decoder | protocol-decode-and-fuzz-message-formats | web application (no schema needed) |
| 108 | Web and protocols | Scapy | protocol-decode-and-fuzz-message-formats | library (Python packet framework) |
| 109 | Web and protocols | WABT | static-unpack-web-code | CLI utilities |
| 110 | Web and protocols | wasm-tools | static-unpack-web-code | CLI tools |
| 111 | Web and protocols | webcrack | static-unpack-web-code | CLI/tool — verify upstream |
| 112 | Web and protocols | Wireshark | platform-intercept-web-and-app-traffic | GUI/CLI (capture/dissector) |
| 113 | Firmware and hardware | avatar2 | domain-emulate-firmware-with-device-models (cross-ref; also debug-step-through-running-code) | framework (coordinates debuggers/emulators/targets; backends required) |
| 114 | Firmware and hardware | Binwalk | domain-extract-firmware-filesystems-and-modules | CLI/tool |
| 115 | Firmware and hardware | ChipWhisperer | domain-measure-side-channels-and-inject-faults | hardware + Python tooling (capture/glitch hardware required) |
| 116 | Firmware and hardware | EMBA | domain-analyze-and-repack-firmware-images | tool (extraction, checks, reports/SBOM) |
| 117 | Firmware and hardware | esptool | domain-flash-and-dump-chip-memory | CLI (Espressif serial bootloader; hardware for device ops) |
| 118 | Firmware and hardware | Facedancer | domain-emulate-and-interact-with-external-devices | framework (Python USB emulation/proxy, GNU/Linux) |
| 119 | Firmware and hardware | FACT | domain-analyze-and-repack-firmware-images | platform (Linux; Docker route unmaintained) |
| 120 | Firmware and hardware | FirmAE | domain-emulate-firmware-with-device-models | emulation platform/tool |
| 121 | Firmware and hardware | flashrom | domain-flash-and-dump-chip-memory | CLI (via supported programmers; hardware required) |
| 122 | Firmware and hardware | Glasgow Interface Explorer | domain-debug-and-probe-on-chip-interfaces | hardware + tool (requires Glasgow hardware) |
| 123 | Firmware and hardware | HALucinator | domain-emulate-firmware-with-device-models | framework (rehosting; target handlers required) |
| 124 | Firmware and hardware | OFRAK | domain-analyze-and-repack-firmware-images | framework (unpack/analyze/modify/repack) |
| 125 | Firmware and hardware | OpenOCD | domain-debug-and-probe-on-chip-interfaces | CLI/server (hardware debug interfaces) |
| 126 | Firmware and hardware | Packetry | domain-capture-and-decode-hardware-signals | application (USB 2.0 analyzer) |
| 127 | Firmware and hardware | Proxmark3 | domain-emulate-and-interact-with-external-devices | client + firmware (compatible hardware required) |
| 128 | Firmware and hardware | QEMU | domain-emulate-firmware-with-device-models | CLI/emulator (GDB stub) |
| 129 | Firmware and hardware | Renode | domain-emulate-firmware-with-device-models | simulator (scriptable platform/peripheral models) |
| 130 | Firmware and hardware | ripcord | domain-analyze-and-repack-firmware-images | pipeline (Ghidra-based, Parquet for DuckDB) |
| 131 | Firmware and hardware | sigrok | domain-capture-and-decode-hardware-signals | tool suite (logic analyzers, protocol decoders) |
| 132 | Firmware and hardware | UEFITool | domain-extract-firmware-filesystems-and-modules | GUI/tool (parses/extracts/replaces modules) |
| 133 | Firmware and hardware | unblob | domain-extract-firmware-filesystems-and-modules | CLI/tool |
| 134 | Firmware and hardware | usb-rea | domain-capture-and-decode-hardware-signals | tool (alpha; capture stack required) |
| 135 | File formats | 010 Editor | parse-byte-structures-with-templates | GUI (commercial hex editor) |
| 136 | File formats | Construct | parse-byte-structures-with-templates | library (Python) |
| 137 | File formats | CyberChef | parse-byte-structures-with-templates | web application (browser) |
| 138 | File formats | Hex Fiend | parse-byte-structures-with-templates | GUI (macOS hex editor) |
| 139 | File formats | Hex Harbinger | parse-byte-structures-with-templates | web application (browser, alpha) |
| 140 | File formats | Hex Viewer for VS Code | parse-byte-structures-with-templates | GUI extension (VS Code) |
| 141 | File formats | ImHex | parse-byte-structures-with-templates | GUI (hex editor) |
| 142 | File formats | Kaitai Struct | parse-byte-structures-with-templates | library / code generator (declarative schemas) |
| 143 | File formats | pyelftools | parse-byte-structures-with-templates | library (Python) |
| 144 | File formats | Resource Cracker | parse-byte-structures-with-templates | GUI (Windows resource viewer/editor) |
| 145 | File formats | Struct Smith | parse-byte-structures-with-templates | web application (browser, alpha) |
| 146 | Game reverse engineering | AssetRipper | domain-extract-game-assets-and-resources | tool (Unity asset export; version-dependent) |
| 147 | Game reverse engineering | Cheat Engine | domain-inspect-live-game-memory | GUI/tool (scanner/debugger/disassembler) |
| 148 | Game reverse engineering | Cpp2IL | domain-recover-game-code-and-metadata | tool (work in progress per author) |
| 149 | Game reverse engineering | FModel | domain-extract-game-assets-and-resources | GUI (Windows x64) |
| 150 | Game reverse engineering | GDRE Tools | domain-extract-game-assets-and-resources + domain-recover-game-code-and-metadata (split by part) | tool (PCK extraction + GDScript decompilation) |
| 151 | Game reverse engineering | Il2CppDumper | domain-recover-game-code-and-metadata | tool (no commits since July 2024) |
| 152 | Game reverse engineering | Il2CppStudio | domain-recover-game-code-and-metadata | tool (experimental; .NET 11 SDK for source builds) |
| 153 | Game reverse engineering | ReClass.NET | domain-inspect-live-game-memory | GUI (structure editor; Windows/Linux) |
| 154 | Game reverse engineering | ReversePort | domain-extract-game-assets-and-resources + domain-recover-game-code-and-metadata (cross-ref, no own skill) | CLI + MCP server (built on REA; separate native decompiler required) |
| 155 | Game reverse engineering | Source 2 Viewer | domain-extract-game-assets-and-resources | GUI/tool (Windows viewer/exporter) |
| 156 | Game reverse engineering | UModel | domain-extract-game-assets-and-resources | tool/viewer (Windows/Linux exporter) |
| 157 | Game reverse engineering | vgmstream | domain-extract-game-assets-and-resources (audio decode section) | library + CLI tools |
| 158 | Binary diffing and patch analysis | BinDiff | static-diff-binary-versions | tool via BinExport exporters (IDA/Ghidra/Binary Ninja) |
| 159 | Binary diffing and patch analysis | Binlex | static-diff-binary-versions | CLI + language bindings |
| 160 | Binary diffing and patch analysis | Diaphora | static-diff-binary-versions | GUI plugin (IDA plugin) |
| 161 | Binary diffing and patch analysis | ghidriff | static-diff-binary-versions | CLI (JSON/Markdown/HTML reports) |
| 162 | Symbolic execution and formal analysis | angr | formal-execute-symbolically-and-solve | library (Python framework) |
| 163 | Symbolic execution and formal analysis | BINSEC | formal-execute-symbolically-and-solve | platform/tool (OCaml source builds) |
| 164 | Symbolic execution and formal analysis | flare-emu | emulate-code-off-host | helper/plugin (archived; IDA/Rizin/radare2 scripting) |
| 165 | Symbolic execution and formal analysis | KLEE | formal-execute-symbolically-and-solve | engine/tool (LLVM bitcode) |
| 166 | Symbolic execution and formal analysis | Miasm | formal-execute-symbolically-and-solve | library/framework (Python) |
| 167 | Symbolic execution and formal analysis | PANDA | emulate-code-off-host | framework (QEMU-based record/replay) |
| 168 | Symbolic execution and formal analysis | Qiling | emulate-code-off-host | library/framework (emulation with OS models) |
| 169 | Symbolic execution and formal analysis | S2E | emulate-code-off-host | platform/tool (selective symbolic execution) |
| 170 | Symbolic execution and formal analysis | Triton | formal-execute-symbolically-and-solve | library (C++/Python) |
| 171 | Symbolic execution and formal analysis | Unicorn | emulate-code-off-host | library (CPU emulation) |
| 172 | Symbolic execution and formal analysis | Z3 | formal-execute-symbolically-and-solve | library + CLI (SMT solver) |
| 173 | Instruction lifting and semantics | BAP | formal-lift-instructions-to-ir | platform/tool (OCaml/opam, LLVM toolchain) |
| 174 | Instruction lifting and semantics | Capstone | formal-lift-instructions-to-ir (support ref) | library (disassembly) |
| 175 | Instruction lifting and semantics | Keystone | formal-lift-instructions-to-ir (support ref) | library (assembler) |
| 176 | Instruction lifting and semantics | Remill | formal-lift-instructions-to-ir | library (LLVM bitcode lifting) |
| 177 | Instruction lifting and semantics | Rewynth | formal-lift-instructions-to-ir | tool (experimental, ARM64 function recovery) |
| 178 | Instruction lifting and semantics | Zydis | formal-lift-instructions-to-ir (support ref) | library (x86/x86-64 decode/encode) |
| 179 | AI-assisted analysis | Binary Ninja MCP Server | static-decompile-native-binaries (access ref) | MCP server |
| 180 | AI-assisted analysis | Chrome DevTools MCP | platform-intercept-web-and-app-traffic (access ref) | MCP server |
| 181 | AI-assisted analysis | Dex Explore by Exmergo | platform-inspect-android-packages (access ref) | agent skill (requires uv, Python 3.11+) |
| 182 | AI-assisted analysis | Gepetto | static-decompile-native-binaries (access ref) | GUI plugin (IDA plugin) |
| 183 | AI-assisted analysis | Ghidra MCP Server | static-decompile-native-binaries (access ref) | MCP server |
| 184 | AI-assisted analysis | GhidraMCP | static-decompile-native-binaries (access ref) | MCP server / Ghidra plugin |
| 185 | AI-assisted analysis | Hex-Rays IDA MCP | static-decompile-native-binaries (access ref) | MCP server |
| 186 | AI-assisted analysis | IDA Pro MCP | static-decompile-native-binaries (access ref) | MCP server |
| 187 | AI-assisted analysis | JADX-AI-MCP | platform-inspect-android-packages (access ref) | MCP server (JADX connection) |
| 188 | AI-assisted analysis | jdx | platform-inspect-android-packages (access ref) | CLI + MCP server |
| 189 | AI-assisted analysis | OpenDeviceDB | platform-inspect-android-packages (access ref) | MCP server + registry (experimental) |
| 190 | AI-assisted analysis | radare2 MCP | static-decompile-native-binaries (access ref) | MCP interface |
| 191 | AI-assisted analysis | re-audit | reference, no own skill in v4 | see morluto description — verify surface upstream |
| 192 | AI-assisted analysis | RES | reference, no own skill in v4 | see morluto description — verify surface upstream |
| 193 | AI-assisted analysis | ReverseAI | reference, no own skill in v4 | see morluto description — verify surface upstream |
| 194 | AI-assisted analysis | WinDbg MCP | debug-step-through-running-code (access ref) | MCP server (built into WinDbg 1.2610.1001.0+) |
| 195 | Practice and communities | crackmes.one | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 196 | Practice and communities | FLARE-On | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 197 | Practice and communities | Microcorruption | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 198 | Practice and communities | OALabs | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 199 | Practice and communities | picoCTF | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 200 | Practice and communities | r/ReverseEngineering | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 201 | Practice and communities | Reverse Engineering Stack Exchange | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 202 | Practice and communities | Root Me | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 203 | Related lists | AI Rebuilds | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 204 | Related lists | Awesome AI Reverse Engineering | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 205 | Related lists | Awesome Cyber Security Heaven | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 206 | Related lists | Awesome Embedded Security | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 207 | Related lists | Awesome Game File Format Reversing | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 208 | Related lists | Awesome REA | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 209 | Related lists | Awesome REA (reacher-z) | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 210 | Related lists | Awesome Reverse Engineering and Malware Analysis | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 211 | Related lists | Awesome Reverse-Engineered | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 212 | Related lists | Awesome Reversing by Reversing.ID | foundations reference (references/foundations.md) | reference (learning / community / catalog) |
| 213 | Related lists | Awesome Web Reversing | foundations reference (references/foundations.md) | reference (learning / community / catalog) |

Total rows: 213.