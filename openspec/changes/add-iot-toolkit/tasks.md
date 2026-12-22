# Tasks — add-iot-toolkit

Change: `add-iot-toolkit` · Spec: `specs/iot-toolkit/spec.md`

## Phase A — Contract and peer read

- [x] T1: Read `subordinate-iot-toolkit.md` fully (scope, separation of the three balena roles, out-of-scope list, evidence path, no-push rule) and search the worktree for the macro-plan citation (mechatronics, balena, Node-RED, CircuitPython terms), recording that no macro-plan file matched in tracked files
- [x] T2: Read a mature peer for scaffold patterns (`pricing-strategies-toolkit` package catalog, plugin manifest, shim and protocol shape, README index, OpenSpec change layout and evidence file) plus the repository validators and the `commit-msg` prose gate

## Phase B — Toolkit scaffold

- [x] T3: `toolkits/iot-toolkit/.claude-plugin/plugin.json` (v0.1.0, BSL-1.1, keywords) and `package.json` (v0.1.0, catalog source `chimeranext/better-toolkits`, 4 skills)
- [x] T4: `toolkits/iot-toolkit/README.md` — three-role separation table, purpose from the contract citation, when/when-not, execution status vocabulary, evidence rule, grouped skills index (FLT, IMG, PRT, FLW), layout, out-of-scope list
- [x] T5: `toolkits/iot-toolkit/references/bibliography.md` — corpus rows C1 to C4 with limits and the explicit non-corpus list (no invented vendor URLs, flags, or versions)

## Phase C — Skills (4 shims + 4 protocols)

- [x] T6: `iot-provision-balena` [FLT] shim and protocol — three-role header, placeholder fleet and device inventory, flash-then-boot-then-register order, credential placeholders, evidence-debt table
- [x] T7: `etcher-flash-image` [IMG] shim and protocol — image identification with checksum-status gap, exact target plus near misses, destructive warning, product-neutral sequence, operator read-back slots
- [x] T8: `embedded-protocol-mqtt` [PRT] shim and protocol — topic tree, QoS by delivery need, retained and last-will decisions, per-device auth placeholders, payload schema with simulated JSON example, MQTT/HTTP/WebSocket routing
- [x] T9: `iot-flow-nodered` [FLW] shim and protocol — node inventory, MQTT contract wiring checks, JavaScript function-node read, Bash exec-node privileged review, credential posture without values, simulated flow JSON, deploy gate

## Phase D — OpenSpec change

- [x] T10: `openspec/changes/add-iot-toolkit/` materialized (`.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md`, `specs/iot-toolkit/spec.md` — 4 skill requirements plus separation and evidence-discipline requirement)

## Phase E — Verification (no push)

- [x] T11: `validate-skills.py` scoped to `toolkits/iot-toolkit/skills` passes (4 skills)
- [x] T12: `check-skills-catalog.py` passes and `marketplace_versioning.py sync` passes (no marketplace change by design)
- [x] T13: `openspec validate add-iot-toolkit --strict` passes
- [x] T14: Sandbox JSON parse of every fenced `json` example in the MQTT and Node-RED protocols passes, with the exact count recorded in the evidence file
- [x] T15: `evidence/evidence-iot-toolkit.md` written with files, exact validation results, uncertainties, and commit plan; subordinate contract file deleted before the final commit; logical CvC commits staged only on claimed paths, each message validated with `prose_gate.py commit-msg`; no push
