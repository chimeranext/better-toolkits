# iot-toolkit

IoT and mechatronics work, sandbox-first: plan a fleet rollout, plan an
image flash, design the device protocol, and review the flow that ties
them together. Real hardware, real fleets, and real removable media are
out of scope for this toolkit. Every protocol here teaches the plan,
the checklist, and the evidence that a later operator run must produce.
No protocol in this toolkit executes provisioning or flashing.

## The three balena things are three different things

Conflating these names is the first failure mode this toolkit exists to
prevent. They differ by kind, by where they run, and by who operates them.

| Name | Kind | Where it runs | Who operates it | What it is not |
|---|---|---|---|---|
| balenaCloud | SaaS fleet platform | Hosted service named in the contract as fleet SaaS | Fleet operator in a browser or API session | Not an operating system. Not a desktop app. |
| balenaOS | Embedded operating system | On the target device (Raspberry Pi and ARM64 class targets are cited in the contract) | The device itself, after it is imaged | Not a fleet SaaS. Not a flashing utility. |
| balenaEtcher | Desktop flashing application | Operator workstation (desktop OS) | A human at the workstation | Not a fleet SaaS. Not the embedded OS. It writes an image to USB or SD media, in the manner of Rufus (contract wording). |

A sentence that swaps one row for another is wrong even if the brand
prefix matches. Say "flash the balenaOS image with balenaEtcher, then
register the device in the balenaCloud fleet" for the full chain. The
short form "provision it with balena" hides which step failed.

## Purpose

The contract source for this toolkit is the macro-plan summary in the
subordinate contract: Phase 6.3 and position 3 (Mechatronics IoT) cite
Node-RED, JavaScript, Bash, balenaCloud, CircuitPython, and Linux, plus
MQTT, HTTP, and WebSocket protocols, plus ESP32, ARM64, Arduino, and
Raspberry Pi target classes. This toolkit turns that citation list into
four bounded agent skills. It does not add software frameworks (owned
by another wave), and it does not touch physical hardware.

## When / when not

**Use this toolkit when**

- A fleet provisioning plan for balenaCloud fleets and balenaOS devices
  needs structure before anyone touches a real account or device.
- An operator needs a balenaEtcher flashing checklist for an image and
  a named USB or SD target, with the destructive-overwrite warning.
- A device protocol needs MQTT topic, quality, and payload design for
  constrained clients such as ESP32, Arduino, or CircuitPython class
  devices, with HTTP or WebSocket considered only where MQTT fails.
- A Node-RED flow (JavaScript function nodes, Bash exec nodes, MQTT
  wiring) needs inventory, review, or a sandbox-safe redesign.

**Do not use this toolkit when**

- You need an action executed on a real fleet, device, broker, or USB
  stick. These protocols produce plans and simulated examples only.
- You need software framework selection. That is outside this toolkit
  by contract, and belongs to a different wave.
- You need a credential, token, or API key created, rotated, or stored.
  Protocols reference credential placeholders by name and refuse values.

## Execution status vocabulary (mandatory in every deliverable)

Every claim about a run carries exactly one status. Never report a
higher status than the evidence supports.

| Status | Meaning |
|---|---|
| `NOT EXECUTED` | The step was planned or described. Nothing ran. This is the default for provisioning and flashing in this toolkit. |
| `SANDBOX` / `SIMULATED` | The step ran locally on fake data, a local stub, or a parsed example. No real fleet, device, broker, or media was touched. |
| `OPERATOR-REPORTED` | A human operator reported an outcome. This toolkit did not observe it. |
| `VERIFIED LIVE` | A real system was observed and read back with evidence attached. A run inside this toolkit never earns this status on its own. |

## Evidence rule

- The only source corpus for product and stack claims in v0.1.0 is the
  contract summary of the macro-plan (see `references/bibliography.md`).
  No vendor URL, console path, CLI flag, or version number is asserted
  beyond that corpus. Gaps are written as gaps.
- Product names are contract citations, not test results. This toolkit
  ran no balenaCloud session, no balenaEtcher flash, no MQTT broker,
  and no Node-RED deploy during its creation. The one sandbox check
  that did run is the JSON example parse recorded in the evidence file.
- Recommendations for a specific fleet, device, or flow are labeled
  **proposal**. A proposal in a protocol is not a result.
- Secrets never enter a deliverable. Tokens, passwords, and credential
  node values appear only as named placeholders such as `<REDACTED>`.

## Skills index (4, grouped for reading — filesystem stays flat)

Tags are the contract tags: FLT (fleet), IMG (desktop image), PRT
(protocol), FLW (flow). The filesystem stays flat, one directory per
skill under `skills/<name>/`, with protocols under
`references/<name>/protocol.md`.

### Fleet — FLT

| Skill | Tag | When |
|---|---|---|
| `iot-provision-balena` | FLT | Plan balenaCloud fleet and balenaOS device provisioning in a sandbox: fleet and device inventory, image and registration order, credential handling by placeholder, and the read-back evidence a live run would owe. |

### Desktop image — IMG

| Skill | Tag | When |
|---|---|---|
| `etcher-flash-image` | IMG escritorio | Plan a balenaEtcher flash from a workstation: verify the image file first, name the exact removable target, warn that flashing overwrites it, and record the operator read-back that a completed flash would owe. |

### Protocol — PRT

| Skill | Tag | When |
|---|---|---|
| `embedded-protocol-mqtt` | PRT | Design MQTT topics, quality settings, retained messages, last-will handling, and payload schemas for constrained devices, and state when HTTP or WebSocket is the honest alternative instead. |

### Flow — FLW

| Skill | Tag | When |
|---|---|---|
| `iot-flow-nodered` | FLW | Inventory and review a Node-RED flow: node wiring, JavaScript function nodes, Bash exec nodes, credential nodes, and MQTT wiring, all validated in sandbox before any deploy is even proposed. |

## Layout

```
toolkits/iot-toolkit/
├── .claude-plugin/plugin.json          # plugin identity (v0.1.0)
├── package.json                        # agent-agnostic skills catalog (4 skills)
├── README.md                           # this file
├── skills/<name>/SKILL.md              # 4 thin shims (frontmatter + protocol link)
└── references/
    ├── <name>/protocol.md              # 4 protocols (SSOTs)
    └── bibliography.md                 # source corpus and limits for v0.1.0
```

Each `SKILL.md` is a thin shim. Protocols share one shape: Purpose ·
When / when not · Inputs · Execution status · Workflow · Evidence table
(source — claim — limit) · Worked sandbox pattern · Output contract ·
Anti-patterns and failure modes · Cross-references.

## Out of scope (by contract)

- Software frameworks. Another wave owns that topic. This toolkit
  names the cited stacks (Node-RED, JavaScript, Bash, CircuitPython,
  Linux) only as the contract cites them.
- Real hardware, real fleets, real brokers, and real USB or SD media.
  Everything here is sandbox or simulated.
- The root marketplace registry. Registration is a controller step
  after review, not part of this toolkit scaffold.
- Any claim that provisioning or flashing was executed. See the status
  vocabulary above.

## Sources

Source corpus and limits: `references/bibliography.md`. OpenSpec
change: `openspec/changes/add-iot-toolkit/` (one requirement per skill
plus a separation and evidence-discipline requirement).
