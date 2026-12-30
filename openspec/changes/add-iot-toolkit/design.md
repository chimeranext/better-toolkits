# Design — add-iot-toolkit

## D1 — Layout (4 flat skills, grouped index only)

```
toolkits/iot-toolkit/
├── .claude-plugin/plugin.json          # v0.1.0, BSL-1.1 (mirrors logistics/pricing peer template)
├── package.json                        # skills catalog: source chimeranext/better-toolkits, 4 skills
├── README.md                           # purpose, three-role separation table, when/when-not, status vocabulary, grouped index
├── skills/<name>/SKILL.md              # 4 thin shims: frontmatter (name, triggers EN/ES) + protocol link
└── references/
    ├── <name>/protocol.md              # 4 protocols (SSOTs)
    └── bibliography.md                 # corpus C1-C4 with limits, explicit non-corpus list
```

Filesystem is flat (one directory per skill, no family nesting). The
README groups the index only: FLT fleet (`iot-provision-balena`) ·
IMG desktop image (`etcher-flash-image`) · PRT protocol
(`embedded-protocol-mqtt`) · FLW flow (`iot-flow-nodered`). The tags
are the contract tags.

Protocol shape (all 4): Purpose · When / when not · Inputs · Execution
status · Workflow (numbered decision steps) · Evidence table (source —
claim — limit) · Worked sandbox pattern · Output contract ·
Anti-patterns and failure modes · Cross-references.

## D2 — Skill map

| # | Skill | Tag | Grounding |
|---|---|---|---|
| 1 | `iot-provision-balena` | FLT | Contract C1 three-role separation. Fleet SaaS (balenaCloud) and embedded OS (balenaOS) roles, placeholder inventory, flash-boot-register order (flash owned by skill 2), credential placeholders, evidence-debt table. |
| 2 | `etcher-flash-image` | IMG desktop | Contract C1 desktop-app role, in the manner of Rufus. Image identification, exact target plus near misses, destructive warning, product-neutral sequence, operator read-back slots. |
| 3 | `embedded-protocol-mqtt` | PRT | Contract C1 protocol list (MQTT primary, HTTP and WebSocket routed honestly). Topic tree, QoS by delivery need, retained plus last will, per-device auth posture, payload schema with parse-checked JSON example. |
| 4 | `iot-flow-nodered` | FLW | Contract C1 stack list (Node-RED, JavaScript, Bash, Linux host class). Node inventory, wiring checks against skill 3, function-node code read, exec nodes as privileged entry points, credential posture, deploy gate. |

## D3 — Separation and evidence discipline (safety of claims)

- **Three-role separation.** balenaCloud is a fleet SaaS, balenaOS is
  an embedded OS, and balenaEtcher is a desktop flashing app. The
  README table, the provisioning protocol header rule, and the spec
  requirement all enforce the split. A merged brand sentence fails
  review in every protocol that can produce one.
- **Status vocabulary.** Every deliverable step carries one status from
  the README table: `NOT EXECUTED` (default), `SANDBOX` (local check
  named), `OPERATOR-REPORTED` (human claim, unobserved), or
  `VERIFIED LIVE` (real read-back attached, never earned in-toolkit).
- **Corpus bound (C1).** The macro-plan summary in the subordinate
  contract is the only product corpus. The macro-plan file itself was
  not found in this worktree (content search returned no matches), so
  nothing beyond the contract summary is quoted or reconstructed.
- **No invented vendor surface.** No console path, menu label, CLI
  flag, API route, version number, price, or URL is asserted for
  balenaCloud, balenaOS, balenaEtcher, any broker, or Node-RED.
  Vendor-specific detail is written as a run-time documentation gap.
- **No secrets.** Credentials appear as role names and `<REDACTED>`
  placeholders only. Firmware, pinout, power, and toolchain detail for
  ESP32, Arduino, ARM64, and Raspberry Pi classes is not asserted,
  because the corpus cites those classes without supplying detail.
- **The one sandbox execution.** JSON examples fenced as `json` in
  the MQTT and Node-RED protocols are parsed locally with Python
  `json`. The parse result is recorded in the evidence file. Syntax
  validity is never upgraded into delivery, deploy, or flash claims.

## D4 — Registration (none, by contract)

The root `.claude-plugin/marketplace.json` is outside the claimed
scope. This change therefore adds no marketplace entry and no web
registry row. `plugin.json` and `package.json` both carry version
0.1.0 so the controller can register the toolkit later without a
version reconciliation step. `marketplace_versioning.py sync` still
passes, because it checks existing marketplace entries against their
plugin manifests and this change alters neither side of that pair.

## D5 — Commits and verification

Logical CvC commits on branch `feat/iot-toolkit`, staging only claimed
paths. Each commit message is validated first with
`prose_gate.py commit-msg` on a message file (the same gate the
commit-msg hook runs). The subordinate contract file is gitignored
and is deleted before the final commit, so it never enters history.
No push. A blocked hook means fix the source file, never bypass.

Verification commands:

- `python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/iot-toolkit/skills`
- `python3 .github/scripts/check-skills-catalog.py`
- `python3 .github/scripts/marketplace_versioning.py sync`
- `openspec validate add-iot-toolkit --strict`
- Local JSON parse of every fenced `json` example in the MQTT and
  Node-RED protocols (inline Python, results in the evidence file).
- `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <message-file>` per commit.

Evidence file: `openspec/changes/add-iot-toolkit/evidence/evidence-iot-toolkit.md`.
