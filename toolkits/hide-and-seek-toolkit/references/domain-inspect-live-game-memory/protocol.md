# Skill `domain-inspect-live-game-memory` — protocol SSOT

## Purpose

Inspect live game-process memory (values, structures) for authorized modding/debugging of your own game/process.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** runtime values/structures in a running game you own (or your lab build) must be found and mapped.

**When not:** ReClass.NET Linux support is documented as tested on Ubuntu 18.04 (source index) — current-distribution validation is on you. Memory editing is scoped to your own processes.

## Agent workflow

1. Authorize and scope the process (your game/build); inventory process/module versions before scanning.
2. Find values: Cheat Engine scanner/debugger/disassembler (mainly game/application modding per source index) — record scan steps so the search is reproducible.
3. Map structures: ReClass.NET interactive structure editor (Windows; Linux per source index with the Ubuntu 18.04 caveat).
4. Tie every structure field to an observed read/write/address; inferred layouts without pointer evidence stay labeled guesses.
5. For engine-level automation/orchestration see ReversePort cross-ref in domain-extract-game-assets-and-resources (no own skill).
6. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
7. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| Cheat Engine | Memory scanner, debugger, and disassembler for finding and changing values in running processes, mainly used for game and application modding. | GUI/tool (scanner/debugger/disassembler) |
| ReClass.NET | Interactive process-memory structure editor for Windows and Linux; upstream documents Linux support tested on Ubuntu 18.04, rather than current-distribution validation. | GUI (structure editor; Windows/Linux) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Scanner session steps, found addresses with module-relative offsets, structure definitions with per-field evidence, process/build hashes.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

GUI-centric tools (both) — export session/structure files as evidence; version/platform caveats above apply. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-extract-game-assets-and-resources`](../domain-extract-game-assets-and-resources/protocol.md); [`domain-recover-game-code-and-metadata`](../domain-recover-game-code-and-metadata/protocol.md); [`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-inspect-live-game-memory/protocol.md`](../../references/domain-inspect-live-game-memory/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
