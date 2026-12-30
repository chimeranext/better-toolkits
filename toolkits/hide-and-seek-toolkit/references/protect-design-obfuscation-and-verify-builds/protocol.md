# Skill `protect-design-obfuscation-and-verify-builds` — protocol SSOT

## Purpose

Design obfuscation/protection layers for your own builds (hide) and verify
what an authorized seek pass can still recover from the protected artifact.
This is the deep protocol built from the personal sources [S2][S4][S5][S6][S8][S9]
(see `references/bibliography.md`); it has no morluto primary tool list.

## Authorization gate

Only software you own or hold written permission to analyze/protect. Seek
verification runs static-first; dynamic work only in an isolated, disposable
sandbox with no production credentials. Obfuscation is a cost-raising
measure, never a security boundary: it delays analysis but cannot prevent
it, and never substitutes for server-side authorization or secure design
[S4][S5][S9].

## When to use / when not

**Use when:** hardening your own release (Android/managed/native/JS/Dart),
choosing which transforms to apply, or red-teaming your protected build
before an attacker does.

**When not:** to protect a client-side secret (rotate/relocate it instead —
obfuscation never made a distributed secret safe [S4][S9]); as a substitute
for server-side authorization; to bypass protections in third-party
software; with any expectation of total irreversibility.

## Hide taxonomy (what each layer hides, and its seek cost)

From the monolith §1, sourced per row:

| # | Technique | What it hides | Source |
| --- | --- | --- | --- |
| H1 | Identifier renaming | Class/method/field/variable names replaced by short or non-ASCII identifiers; originals are stripped, not recoverable — only guessable by pattern/semantics | [S4][S5] |
| H2 | String encryption / protection | Literals stored encrypted/transformed, rebuilt only at runtime; static tools see ciphertext and a decryptor stub | [S4][S5][S7] |
| H3 | Control-flow obfuscation | Flattening, opaque predicates, dead/dummy code, junk instructions, branches that land inside other instructions; decompiler CFG explodes or fails | [S2][S4][S5][S8] |
| H4 | Import hiding | Real API addresses computed through trampolines (sequence of ADD/SUB/XOR on a register ending in an indirect jump) instead of a readable import table | [S2] |
| H5 | Reflection / dynamic loading | Names resolved at runtime (reflection, DI, serialization, `exec*`, anonymous in-memory FDs), so static cross-references miss the real callee/payload | [S4][S6] |
| H6 | Packers & commercial protectors | Compressed/encrypted payload unpacked at runtime; commercial hardening suites layer H1+H2+H3 plus resource/asset encryption (e.g. PreEmptive Dotfuscator/DashO/JSDefender, Guardsquare DexGuard/iXGuard) | [S1][S8] |
| H7 | Anti-tamper runtime checks (generic) | Integrity/signature verification, installer/license checks, anti-debugging, root/jailbreak/emulator/hook detection — runtime defenses, distinct from static obfuscation; coverage varies by product and platform | [S4] |
| H8 | Anti-dynamic diversification | Code split into small gadgets dispatched by a branching function whose target depends on execution history; one traced run does not generalize to other inputs | [S8] |
| H9 | Virtualization / JIT | Code lifted to a custom bytecode VM or generated at runtime; analyst must recover handlers and bytecode before any logic is visible | [S6] |
| H10 | Anti-LLM obfuscation | Exploits LLM-agent weaknesses: context-window exhaustion, per-run cost caps, and shortcut bias — decoy solutions, misdirection ciphers, chained decryption layers that are cheap natively (~55 ms) but expensive to emulate statically | [S6] |

### PreEmptive frame [S4]: 8 transforms vs 3 runtime defenses

8 transforms: renaming, string protection, control-flow, opaque predicates,
dead code, metadata reduction, instruction transformation,
reflection-aware renaming. 3 runtime defenses: tamper detection,
anti-debugging, root/emulator/hook detection. Obfuscation ≠ encryption ≠
minification. Baseline: stripping debug info and nonessential metadata
(source files, diagnostic-only symbols) reduces analyst context, but
metadata the runtime needs (reflection names, serialization fields) must
stay or be privately mapped for stack traces [S4].

### Guardsquare empirical frame [S5]

Decompiling an obfuscated APK: names unrecoverable (only guessable),
encrypted strings invisible to static tools (ciphertext + decryptor stub),
scrambled CFGs; multi-layer hardening must cover code, resources, assets,
and manifest together (DexGuard/iXGuard). Renaming is irreversible —
reverse renaming is pattern/semantics guessing with address evidence.

### SBA Research frame [S8]

Collberg potency/resilience/cost metrics make protection claims measurable;
perfect obfuscation is impossible (Barak et al.); branching-function
diversification (H8) defeats single-trace generalization. Measure, do not
assert.

### Elastic anti-LLM constraints [S6]

Tigress benchmark (Claude Opus 4.6 + IDA MCP): agents solved only 40% of
single/paired-transform targets and 0% of heavy combos. Three vibecoded
anti-LLM variants — chained-encryption "Matryoshka", decoy-solution
"Double Fond", dispatch maze — exploit context windows, budget caps, and
shortcut bias, at ~55 ms native cost for chained layers. Transfer the
cost lesson (budget the seek side; checkpoint to files), not literal
recipes: these are benchmark constructs, and heavy layers also raise your
own debugging/support cost.

### stealth_enum selective-use limit [S9][S10]

Dart-specific: stock enums leak name strings into the AOT object pool and
sequential indices; `stealth_enum` (extension type over `int`, HMAC-derived
32-bit values, optional XOR names) removes those anchors — but only for
enum-shaped data, with a secret `key:` offline reversal is infeasible
while the public default salt is not, and the shipped decoder can be
hooked dynamically. Generalize honestly: apply a layer where it actually
removes the anchor, and never generalize one artifact's win to the whole
binary (see `platform-recover-dart-flutter-snapshots`).

## Agent workflow

1. **Authorize and scope your own artifact.** Inventory release hash,
   features in scope, seek budget (time/context), and shipping targets.
2. **Baseline hygiene [S4].** Strip debug info/nonessential metadata;
   decide the private mapping for runtime-needed names.
3. **Pick layers by hide-target (H1–H10 table).** Layer independently —
   each layer hides a different thing at a different seek cost. Prefer
   commercial suites (PreEmptive, Guardsquare) only with their stated
   coverage; record product/tool+version per layer.
4. **Runtime defenses as a separate decision (H7).** Tamper/anti-debug/
   environment checks are runtime defenses [S4], distinct from static
   transforms; coverage varies by product/platform — do not claim static
   transforms provide them.
5. **Verify by seeking your own build.** Run the authorized seek workflow
   (triage → strings → decompile → layer-specific undo → dynamic, per the
   platform/static/dynamic skills) and record what was actually recovered,
   at which offset, by which tool. Use [S5] as the checklist: names?
   strings? CFG? resources/assets/manifest?
6. **Anti-LLM realism [S6].** Assume the seeker budgets context/cost and
   hunts shortcuts; measure your build's seek cost empirically (Collberg
   framing [S8]) instead of asserting opacity.
7. **Secrets rule.** If verification recovers credentials/keys from your
   artifact, treat it as compromised: rotate them.

## Tool / approach table

No morluto primary entries; rows are the personal-source approaches above.

| Tool / approach | Description (personal-source note) | Agent surface |
| --- | --- | --- |
| PreEmptive (Dotfuscator/DashO/JSDefender) | 8 transforms + 3 runtime defenses taxonomy [S4]; commercial protectors layering H1+H2+H3 plus resource/asset encryption (monolith H6) | vendor tooling — verify headless/CLI surface upstream |
| Guardsquare (DexGuard/iXGuard) | Empirical APK decompilation behavior [S5]; multi-layer hardening of code, resources, assets, manifest | vendor tooling — verify headless/CLI surface upstream |
| SBA Research metrics [S8] | Collberg potency/resilience/cost; Barak et al. impossibility; branching-function diversification | method/metrics (no tool) |
| Elastic anti-LLM variants [S6] | Matryoshka / Double Fond / dispatch maze against LLM agents; Tigress benchmark (40% single/paired, 0% heavy) | benchmark study (design constraints) |
| stealth_enum [S9][S10] | Dart extension-type enums removing AOT object-pool anchors; HMAC ints + XOR names; selective-use limits | case study (Dart) |

## Evidence to record

- Build manifest: transforms applied per layer (H1–H10), product/tool+version, release hash, targets.
- Mapping-file custody and runtime-needed-name decisions [S4].
- Authorized seek report: recovered vs withheld per layer, each with tool, hash, and offset/symbol/command evidence.
- Secret-rotation record if verification recovered real secrets.

## Limits

- **No total irreversibility.** Renaming destroys originals [S5]; SBA
  framing: perfect obfuscation is impossible [S8]; virtualization/heavy
  combos may resist decompilers — and authorized seekers — entirely
  [S5][S6], which cuts both ways for supportability.
- **Cost asymmetry cuts both ways.** Layered hides are cheap to apply and
  expensive to undo; scope features and budget first [S6].
- Obfuscation ≠ encryption ≠ minification [S4]; mapping-file and secrets
  mistakes void the protection.

## Cross-references

[`identify-artifact-format-capabilities-and-mitigations`](../identify-artifact-format-capabilities-and-mitigations/protocol.md);
[`static-recover-control-flow`](../static-recover-control-flow/protocol.md);
[`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md);
[`platform-recover-dart-flutter-snapshots`](../platform-recover-dart-flutter-snapshots/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/protect-design-obfuscation-and-verify-builds/protocol.md`](../../references/protect-design-obfuscation-and-verify-builds/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
