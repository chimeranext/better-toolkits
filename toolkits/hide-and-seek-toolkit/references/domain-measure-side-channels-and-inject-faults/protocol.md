# Skill `domain-measure-side-channels-and-inject-faults` — protocol SSOT

## Purpose

Measure side channels (power analysis traces) and inject faults (glitching) against authorized hardware targets.

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** leakage/fault behavior of a specific device under test must be captured experimentally, with capture/target hardware present.

**When not:** Live capture and glitching require compatible capture and target hardware (source index). This is hardware experimentation on your own DUT — scope, safety, and DUT ownership first.

## Agent workflow

1. Authorize and scope the device under test (DUT), lab safety, and experiment question (which leakage/fault effect, which countermeasure claim).
2. Set up ChipWhisperer capture/target hardware per its documented configuration; record hardware revisions, target firmware hash, trigger/clock setup.
3. Capture traces/glitch attempts as versioned datasets; report acquisition parameters with every statistical claim.
4. Separate measured effects from modeled expectations; a fault that drops a check once is an existence proof for that setup, not a general break.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| ChipWhisperer | Hardware and Python tooling for side-channel power analysis and fault-injection experiments; live capture and glitching require compatible capture and target hardware. | hardware + Python tooling (capture/glitch hardware required) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Hardware revisions, DUT firmware hash, acquisition parameters, raw trace/glitch datasets, and per-claim statistical/model evidence.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Hardware-gated by definition; results are setup-specific (probe placement, clock, target revision) and must not be generalized beyond the measured configuration. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-debug-and-probe-on-chip-interfaces`](../domain-debug-and-probe-on-chip-interfaces/protocol.md); [`domain-capture-and-decode-hardware-signals`](../domain-capture-and-decode-hardware-signals/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-measure-side-channels-and-inject-faults/protocol.md`](../../references/domain-measure-side-channels-and-inject-faults/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
