# Skill `static-recover-control-flow` — protocol SSOT

## Purpose

Recover readable control flow from native code hardened with import
trampolines (H4), opaque branches / overlapping instructions (H3), and
history-dependent branching functions/gadgets (H8). Deep protocol from the
personal sources [S2] Ferib and [S8] SBA Research (monolith §1/§3); no
morluto primary tool list.

## Authorization gate

Only software you own or hold written permission to analyze. Work on a
**copy**, never the hashed original. Obfuscation is a cost-raising
measure, never a security boundary [S4][S5][S9].

## When to use / when not

**Use when:** a decompiler CFG explodes or fails on flattened/opaque code;
imports are hidden behind arithmetic trampolines; a conditional jump
lands inside another instruction; or dispatch depends on execution
history (branching functions).

**When not:** to force a readable CFG by deleting evidence; never patch
the hashed original; do not promise total recovery — some layers resist
decompilers entirely [S5][S6].

## Hide layers addressed

| Layer | Signal | Recovery (source) |
| --- | --- | --- |
| H4 import hiding [S2] | No readable import table; register computed by ADD/SUB/XOR sequence ending in indirect jump | Fold the trampoline's register arithmetic to the real API pointer; automate per trampoline |
| H3 opaque branches [S2][S4][S5][S8] | Branch lands inside another instruction; overlapping/junk instructions; CFG explosion | Deflow: detect collisions, force unconditional, NOP-slide junk on a copy |
| H8 branching functions [S8] | Small gadgets dispatched by a branching function; target depends on execution history | Treat one trace as non-generalizing; assess with Collberg potency/resilience/cost [S8] |

## Agent workflow

1. **Authorize and scope; inventory hash** (`sha256sum <artifact>`).
   Copy the artifact; all patches apply to the copy only.
2. **Triage signals first** (identify skill): import trampolines,
   branches into instruction interiors, dispatcher loops. Record the
   observed signal per function — do not start patching on suspicion.
3. **H4 — import trampolines (Ferib [S2]).** For each trampoline: the
   target register is built by a sequence of ADD/SUB/XOR ending in an
   indirect jump. Fold the arithmetic chain programmatically (one
   function ≈ 40 min by hand [S2] — automate per trampoline) to recover
   the real API pointer; record trampoline address → API per entry.
4. **H3 — opaque branches (Ferib/Deflow [S2]).** When a conditional jump
   lands inside another instruction, the linear path is junk. Deflow
   discipline: detect instruction collisions, force the conditional
   unconditional along the real edge, NOP-slide the junk. Expect
   minutes-to-hours on large binaries; checkpoint collision lists and
   patch offsets to files.
5. **H8 — branching functions (SBA [S8]).** Gadget dispatch depends on
   execution history: one traced run must not generalize to other inputs
   [S8]. Record which inputs/history were exercised; use Collberg
   potency/resilience/cost framing for claims; perfect obfuscation is
   impossible (Barak et al. via [S8]) — state residual recovery honestly.
6. **Rebuild and re-verify.** Re-decompile the recovered copy; diff CFG /
   function evidence against the original; every recovered edge, API, and
   name carries offset evidence.
7. **Script-level analogue ([S7] Fox, for source-level H2/H3).** In
   scripts/bundles: walk from the first call, delete functions that only
   return constants, fold constant arithmetic, decode number-to-char
   tables and layered base64, recognize hand-rolled XOR. Keep the cleaned
   listing as evidence. (Bundle mechanics: `static-unpack-web-code`.)

## Tool / approach table

No morluto primary entries; rows are the personal-source techniques.

| Tool / approach | Description (personal-source note) | Agent surface |
| --- | --- | --- |
| Ferib IAT trampoline folding [S2] | ADD/SUB/XOR chain on a register ending in indirect jump hides the API; folding recovers the pointer instead of reading a scrubbed import table | technique — automate via decompiler scripting surface |
| Ferib / Deflow opaque-branch recovery [S2] | Collision detection, force unconditional, NOP-slide junk restores a decompilable CFG | technique/algorithm — apply on a copy |
| SBA branching functions/gadgets [S8] | History-dependent gadget dispatch; Collberg potency/resilience/cost metrics | method/metrics (no tool) |
| Fox script-noise walk [S7] | First-call walk, constant-function deletion, constant folding, char-code tables | technique (source-level analogue) |

## Evidence to record

- Artifact hash + working-copy hash; per-trampoline folded target API with instruction addresses.
- Deflow collision list and every patch offset on the copy; before/after CFG exports.
- H8: inputs/history exercised per trace; potency/resilience/cost basis for any claim.
- Script analogue: cleaned listing tied to original bundle/script hash.

## Limits

- **No total recovery guarantee.** Renaming (H1) destroys original names;
  H3/H9 layers may resist decompilers entirely; [S5] and [S6] show
  decompilation failures, not just noise.
- **Cost asymmetry.** Layered hides are cheap to apply, expensive to undo;
  LLM agents solved 0% of heavy combos in [S6]. Scope features and budget
  before starting; checkpoint findings to files.
- A recovered CFG proves the copy's structure, not the original author's
  source — mark inferred names/edges as inference.

## Cross-references

[`static-decompile-native-binaries`](../static-decompile-native-binaries/protocol.md);
[`protect-design-obfuscation-and-verify-builds`](../protect-design-obfuscation-and-verify-builds/protocol.md);
[`debug-step-through-running-code`](../debug-step-through-running-code/protocol.md);
[`static-unpack-web-code`](../static-unpack-web-code/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/static-recover-control-flow/protocol.md`](../../references/static-recover-control-flow/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
