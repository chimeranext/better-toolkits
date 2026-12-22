# Proposal — add-iot-toolkit

**Change:** `add-iot-toolkit`
**Domain:** `toolkit:iot-toolkit`
**Status:** Proposed (implemented in this worktree and branch; no push)

## What

Create a NEW toolkit `toolkits/iot-toolkit/` with **4 flat skills**.
Each skill is a thin `skills/<name>/SKILL.md` shim plus a
`references/<name>/protocol.md` SSOT:

1. `iot-provision-balena` [FLT fleet] — sandbox provisioning plans for
   balenaCloud fleets and balenaOS devices, with credential placeholders
   and a live-run evidence-debt table.
2. `etcher-flash-image` [IMG desktop] — balenaEtcher desktop flashing
   plans: image identification, exact removable target naming,
   destructive-overwrite warning, and operator read-back slots.
3. `embedded-protocol-mqtt` [PRT protocol] — MQTT topic taxonomy, QoS
   by delivery need, retained and last-will decisions, payload schema,
   and honest HTTP or WebSocket routing for constrained devices.
4. `iot-flow-nodered` [FLW flow] — Node-RED flow inventory and review:
   wiring against the MQTT contract, JavaScript function nodes, Bash
   exec nodes as privileged entry points, and credential posture.

The toolkit separates three things the contract names as distinct by
nature: balenaCloud is a fleet SaaS, balenaOS is an embedded operating
system, and balenaEtcher is a desktop flashing application in the
manner of Rufus. No skill merges those roles.

## Why

- A rollout sentence that says "provision it with balena" hides which
  of the three steps (fleet registration, embedded OS, desktop flash)
  is actually being discussed or failing. The separation is the first
  correctness fix in this domain.
- Provisioning and flashing are destructive or account-touching live
  actions. A sandbox-first toolkit can still deliver the inventory,
  order, warnings, and evidence debt that make a later live run safe
  to review, without claiming any live action happened.
- The contract citation (macro-plan §5 Phase 6.3 and §10 position 3,
  Mechatronics IoT) names Node-RED, JavaScript, Bash, balenaCloud,
  CircuitPython, and Linux, plus MQTT, HTTP, and WebSocket, plus ESP32,
  ARM64, Arduino, and Raspberry Pi target classes. Four bounded skills
  cover that list without expanding into software frameworks, which
  the contract assigns to another wave.

## What Changes

- New `toolkits/iot-toolkit/` (plugin.json v0.1.0, package.json catalog
  of 4 skills, README, 4 shims, 4 protocols,
  `references/bibliography.md`).
- OpenSpec delta `specs/iot-toolkit/spec.md` — one requirement per
  skill (4) plus one separation and evidence-discipline requirement.
- Evidence file `evidence/evidence-iot-toolkit.md` in this change
  folder, recording files, exact validation results, and limits.

## Non-goals

- No root marketplace registration. `.claude-plugin/marketplace.json`
  is outside the claimed scope. The controller registers after review.
- No software-frameworks content. Another wave owns that topic.
- No real hardware, fleet, broker, flow runtime, or USB or SD media.
  Everything shipped here is sandbox, simulated, or plan-only.
- No claim that provisioning or flashing was executed. Every such step
  carries `NOT EXECUTED` until a live operator supplies read-back.
- No vendor console path, CLI flag, version, or URL asserted beyond
  the contract corpus (see `toolkits/iot-toolkit/references/bibliography.md`).
- No push. Commits stay on branch `feat/iot-toolkit` in this worktree.

## Success criteria

- `validate-skills.py` scoped to the new toolkit reports 4 skills OK.
- `check-skills-catalog.py` passes with the 4-skill catalog on disk.
- `openspec validate add-iot-toolkit --strict` passes.
- `marketplace_versioning.py sync` passes (existing entries unchanged,
  since this change registers nothing new).
- Every JSON example fenced as `json` in the MQTT and Node-RED
  protocols parses locally, and the evidence file records the check.
- Commit messages pass `prose_gate.py commit-msg` before each commit.
- Git status shows only claimed paths:
  `openspec/changes/add-iot-toolkit/**` and `toolkits/iot-toolkit/**`.
