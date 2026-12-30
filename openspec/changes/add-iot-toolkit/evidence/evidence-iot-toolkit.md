# Evidence — iot-toolkit implementer (Wave 3-J)

Worktree: `/home/kvttvrsis/Documentos/GitHub/chimeranext/better-toolkits/.agents/worktrees/iot-toolkit`
Branch: `feat/iot-toolkit` (base `origin/dev` @39e7cbc8, verified with
`git log --oneline -3` at start). **No push.** Logical CvC commits stay
on this branch. Direct mode, single implementer, no subagents.

Contract: `subordinate-iot-toolkit.md` (Wave 3-J), read in full at the
start. It is gitignored (`subordinate-*.md` in `.gitignore`) and is
deleted before the final commit, per contract. It never enters history.

## Separation enforced (the contract objective)

The toolkit keeps three distinct things separate in every artifact:

| Name | Role stated in all artifacts |
|---|---|
| balenaCloud | Fleet SaaS |
| balenaOS | Embedded operating system |
| balenaEtcher | Desktop flashing application for USB/SD images, in the manner of Rufus |

The README carries a three-role table. The provisioning protocol opens
with a mandatory three-role header rule. The OpenSpec spec carries a
dedicated separation requirement. No artifact claims a provisioning or
flashing execution: statuses stay `NOT EXECUTED` unless a local sandbox
check is named.

## Files created

Toolkit (`toolkits/iot-toolkit/`):

- `.claude-plugin/plugin.json` — v0.1.0, BSL-1.1, author/homepage/
  repository mirrored from peer manifests. Description states the
  three-role separation and the no-unexecuted-claims rule.
- `package.json` — v0.1.0, private, catalog source
  `chimeranext/better-toolkits`, skills = `embedded-protocol-mqtt`,
  `etcher-flash-image`, `iot-flow-nodered`, `iot-provision-balena`.
- `README.md` — three-role separation table, purpose from the contract
  citation, when/when-not, execution status vocabulary (`NOT EXECUTED`,
  `SANDBOX`, `OPERATOR-REPORTED`, `VERIFIED LIVE`), evidence rule,
  grouped index (FLT, IMG, PRT, FLW), layout, out-of-scope list.
- `references/bibliography.md` — corpus rows C1–C4 with limits plus an
  explicit non-corpus list (no invented vendor URLs, flags, versions,
  console paths, or device detail).
- 4 shims `skills/<name>/SKILL.md` — frontmatter name matching the
  directory, EN/ES trigger descriptions, protocol link, one-line scope
  naming the sibling skills it routes to.
- 4 protocols `references/<name>/protocol.md`:
  - `iot-provision-balena` [FLT] — three-role header, placeholder fleet
    and device inventory with stages, flash-boot-register order,
    credential placeholders, live-run evidence-debt table.
  - `etcher-flash-image` [IMG escritorio] — image identification with
    checksum-status gap, exact target plus near misses, destructive
    warning with acknowledgement slot, product-neutral sequence,
    operator read-back slots.
  - `embedded-protocol-mqtt` [PRT] — topic tree, QoS by delivery need,
    retained and last-will decisions, per-device auth placeholders,
    payload schema with one simulated JSON example, MQTT/HTTP/WebSocket
    routing per consumer.
  - `iot-flow-nodered` [FLW] — node inventory, MQTT contract wiring
    checks, JavaScript function-node read (with example code),
    Bash exec-node privileged review, credential posture as set/unset,
    simulated flow JSON, deploy gate.

OpenSpec (`openspec/changes/add-iot-toolkit/`):

- `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-15`)
- `proposal.md`, `design.md`, `tasks.md` (15 tasks, all `[x]`)
- `specs/iot-toolkit/spec.md` — 5 requirements (one per skill plus
  separation and evidence discipline), each with scenarios.
- This evidence file at `evidence/evidence-iot-toolkit.md`.

No other paths were created or modified. `git status --short` before
committing showed only `?? openspec/changes/add-iot-toolkit/` and
`?? toolkits/iot-toolkit/`. In particular `.claude-plugin/marketplace.json`
(root) was not touched, per contract out-of-scope.

## Validation results (exact)

Commands run in the worktree (`/tmp/opencode/` scratch for the JSON
parse script and commit message files, outside the repo):

```
$ python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/iot-toolkit/skills
OK: 4 skills validated
[exit 0]
$ python3 .github/scripts/check-skills-catalog.py
skills catalog OK (26 units)
[exit 0]
$ python3 .github/scripts/marketplace_versioning.py sync
[exit 0] (no output)
$ openspec validate add-iot-toolkit --strict
Change 'add-iot-toolkit' is valid
[exit 0]
$ python3 ./check-iot-json.py  (scratch: /tmp/opencode/check-iot-json.py)
toolkits/iot-toolkit/references/embedded-protocol-mqtt/protocol.md: 1 json fence(s)
  fence 1: OK
toolkits/iot-toolkit/references/iot-flow-nodered/protocol.md: 1 json fence(s)
  fence 1: OK
total json fences: 2, failures: 0
[exit 0]
$ python3 -m json.tool toolkits/iot-toolkit/.claude-plugin/plugin.json
[exit 0]
$ python3 -m json.tool toolkits/iot-toolkit/package.json
[exit 0]
$ bash shared/scripts/check-mcp-status.sh
check-mcp-status: OK (spawn probes pass, no servers in Error)
[exit 0] (one non-fatal auth warning for opencode_console)
$ python3 .github/scripts/check-prose-standards.py
ste-standards: 39 files, 480 hard violation(s), 0 file(s) over baseline, 0 stale entr(ies) fixable
ste-standards: OK (shrink-only baseline holds)
[exit 0]
```

Commit-message gate (contract-required, run per message file before
each commit; silent pass = exit 0):

```
$ python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/commit-msg-1.txt
[exit 0]
$ python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/commit-msg-2.txt
[exit 0]
$ python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/commit-msg-3.txt
[exit 0]
```

Additional structural checks (inline reads/greps during creation):
shim frontmatter names match directories (also enforced by
`validate-skills.py`); catalog lists exactly the 4 on-disk skills (also
enforced by `check-skills-catalog.py`, units 25 → 26); specs requirement
count = 5; tasks checked = 15, unchecked = 0; no `??`/`Hmm` drafting
artifact remains in `toolkits/iot-toolkit/` (grep, 0 matches after fix).

Sampled non-contract check (disclosed, not a pass criterion): markdown
mode of the prose gate reports findings on the new Markdown files
(9 README, 3 bibliography, 6/7/6/8 per protocol, 5 proposal, 4 design,
10 tasks, 9 spec), mostly long-sentence and synonym-rotation classes.
The contract scopes the gate to `commit-msg` mode, which passes 3/3
above. The actual pre-commit prose hook (`check-prose-standards.py`,
shrink-only baseline) passes. For peer calibration, the same markdown
gate reports 11 findings on the already-merged
`toolkits/pricing-strategies-toolkit/references/follow-the-money/protocol.md`.
No markdown-mode bypass marker was added anywhere.

## Commits (logical, CvC, claimed paths only)

Planned and executed in this order, each message pre-validated with
`prose_gate.py commit-msg` (exit 0 each, see above):

1. `feat(iot-toolkit): add iot toolkit scaffold and skill protocols`
   — stages only `toolkits/iot-toolkit/**`.
2. `docs(openspec): add iot toolkit change specification`
   — stages only `openspec/changes/add-iot-toolkit/` except `evidence/`.
3. `docs(iot-toolkit): record iot toolkit validation evidence`
   — after deleting `subordinate-iot-toolkit.md`; stages only
   `openspec/changes/add-iot-toolkit/evidence/evidence-iot-toolkit.md`.

Commit hashes are reported in the implementer final summary (they
cannot appear inside this file without self-reference). No push.
If a pre-commit hook blocks a commit, the source file is fixed and
the commit retried. No hook bypass flag is used.

## Evidence discipline applied

- **Only executed claims:** the 4-skill validation, the catalog check
  (26 units), marketplace sync, `openspec validate --strict`, the
  2-fence JSON parse, the two `json.tool` manifest parses, the MCP
  status probe, and the prose-standards baseline check — each with its
  exact command and exit above. Everything else is plan or proposal.
- **Never claimed executed:** fleet provisioning, device registration,
  media flashing, MQTT publish/subscribe/retain/will behavior, Node-RED
  import/deploy/exec, and any vendor console or CLI interaction. All
  carry `NOT EXECUTED` in the protocols, per the README vocabulary.
- **Corpus bound:** product and stack claims trace to corpus row C1
  (the contract summary of macro-plan §5 Phase 6.3 and §10 position 3:
  Node-RED/JavaScript/Bash/balenaCloud/CircuitPython/Linux, MQTT/HTTP/
  WebSocket, ESP32/ARM64/Arduino/Raspberry Pi). Peer patterns (C2) gave
  layout only. No URL, flag, version, console path, price, pinout, or
  firmware detail was invented for any vendor surface or device class.
- **Sandbox examples labeled:** MQTT payload and Node-RED flow examples
  are captioned simulated/proposal. Their JSON syntax passes (C4). The
  JavaScript function-node snippet and all tables are review text,
  never executed.

## Uncertainties and limits (stopping conditions: none triggered)

- **Macro-plan file not found in worktree.** Content searches for the
  mechatronics citation terms (`Mecatr`, `balena`, `Node-RED`,
  `CircuitPython`) returned no matches in tracked files, and no
  `*macro*` file exists. The contract summary (C1) is therefore the
  sole macro-plan source, and no macro-plan wording beyond it was
  reconstructed. If the controller holds the macro-plan elsewhere, a
  later alignment pass may reconcile names or tags.
- **No vendor documentation consulted.** Console paths, CLI flags, API
  routes, plan names, and versions for balenaCloud, balenaOS,
  balenaEtcher, brokers, and Node-RED are deliberate gaps (run-time
  documentation fills them), recorded in `references/bibliography.md`.
- **No marketplace registration.** By contract. `plugin.json` and
  `package.json` agree at 0.1.0 so the controller can register the
  toolkit without a version reconciliation step. Until then the
  toolkit is files-on-disk only, which `marketplace_versioning.py sync`
  tolerates (it checks existing entries only; exit 0 recorded above).
- **Hardware classes are citations, not tests.** ESP32, Arduino,
  Raspberry Pi, and ARM64 appear only as contract-cited target classes.
  No behavior was measured on any of them.
- **Markdown prose gate sampled, not passed.** See the disclosure
  under Validation results. The contract gate (`commit-msg`) passes;
  the enforced pre-commit prose hook (shrink-only baseline) passes.
- **Drafting defect caught and fixed:** an early draft of the Node-RED
  protocol Step 5 carried a broken placeholder sentence. It was caught
  by re-reading, edited, and verified absent by grep (0 matches).

## State

Toolkit and OpenSpec change complete in worktree
`.agents/worktrees/iot-toolkit`, branch `feat/iot-toolkit`. Three
logical commits on claimed paths only. **Not pushed**, per contract.
Ready for controller review, marketplace registration, and merge
discipline.
