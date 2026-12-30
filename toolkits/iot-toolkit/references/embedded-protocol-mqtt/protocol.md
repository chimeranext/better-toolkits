# embedded-protocol-mqtt — protocol (SSOT)

## Purpose

Design the messaging contract between constrained IoT devices and
their consumers. The contract citation names MQTT, HTTP, and WebSocket
as the protocol choices. This protocol takes MQTT as the primary
design target because telemetry publishers on ESP32 class, Arduino
class, CircuitPython class, and Linux host class devices are the
contract's device story. It states plainly when HTTP or WebSocket is
the honest alternative instead of forcing MQTT everywhere.

Output is a topic taxonomy, quality choices with reasons, retained and
last-will decisions, an authentication posture by placeholder, and a
payload schema with a simulated example. No broker is contacted. No
device publishes. Example JSON in this file is parse-checked locally
(sandbox), and that parse is the only execution claimed.

## When / when not

**Use when** telemetry or command topics, QoS levels, retained
messages, last-will behavior, or payload shapes need design for
constrained-class devices, or when a flow needs a topic contract to
wire against (`iot-flow-nodered` consumes this output).

**Do not use when** the task is fleet provisioning, media flashing,
broker administration on a live system, or firmware authoring. This
protocol designs contracts. It deploys nothing.

## Inputs (minimum)

- Device placeholders and roles (for example `device-001`, sensor
  gateway). Real client identifiers are operator-supplied at run time.
- Signal list: what each device measures or accepts, in plain words.
- Delivery need per signal: must-not-lose, best-effort, or latest-only.
- Connectivity posture per device class (always-on Linux host versus
  intermittent constrained client), stated as a planning assumption.
- Sandbox boundary. The default boundary is no live broker at all.

## Execution status (mandatory on every claim)

Design claims carry `SANDBOX` only for the local JSON parse of the
worked example. Every publish, subscribe, retain, and reconnect
statement about a real system carries `NOT EXECUTED`. A design that
reads as if messages already flowed fails review until each such verb
is demoted to proposal tense.

## Workflow

### Step 1 — Fix the topic taxonomy before payloads

Use one rooted tree and write it down:

```
site/<site>/device/<device-id>/telemetry/<signal>
site/<site>/device/<device-id>/status
site/<site>/device/<device-id>/command/<command>
site/<site>/device/<device-id>/command-status/<command>
```

Rules: device identity sits in the topic, signal names stay short and
stable, wildcards are a subscription tool and never a publish target,
and no topic carries a credential, a token, or a personal identifier.
A new signal adds a leaf. It never reshapes the tree mid-review.

### Step 2 — Assign QoS by delivery need, with a reason per signal

| Need | QoS proposal | Reason to record |
|---|---|---|
| Must-not-lose event (alarm, command acknowledgement) | 1 | At-least-once delivery tolerates duplicates the consumer must dedupe by message id. |
| Periodic telemetry where latest value wins | 0 | Best-effort delivery matches sensors that republish on the next cycle. |
| Exactly-once semantics | Avoid as a default claim | This protocol does not promise exactly-once end-to-end behavior. State the dedupe or idempotence mechanism instead. |

Every row records its reason. A QoS level without a recorded delivery
need is an opinion and fails review. Constrained clients (ESP32 class,
Arduino class, CircuitPython class) strengthen the case for QoS 0
telemetry, because retry storage and reconnection cost are real on
those targets. That sentence is a design proposal, not a measurement.

### Step 3 — Decide retained messages and last will explicitly

- Retained: keep only the `status` topic retained, so a late
  subscriber learns the last known device state. Telemetry stays
  non-retained by default. A retained telemetry design needs a
  written reason and an expiry or overwrite story.
- Last will: each device registers a will on its `status` topic with
  an offline payload, cleared by a retained online payload at connect.
  The will is the offline signal. Absence of a will design means
  absence detection is manual, and the deliverable must say so.

### Step 4 — State authentication and transport posture by placeholder

Name the roles, never the secrets. The design records: per-device
credential placeholder (`<REDACTED>`), broker-side identity per device
placeholder, and a transport protection requirement stated as a
run-time decision (fill from current broker documentation). Topics
from Step 1 double as the authorization sketch: a device placeholder
publishes under its own device prefix and nowhere else. Any design
where one credential publishes for every device fails review.

### Step 5 — Fix the payload schema and one simulated example

Telemetry payloads are JSON objects with a stable field set:

```json
{
  "device": "device-001",
  "signal": "temperature",
  "value": 21.4,
  "unit": "degC",
  "ts": "2026-12-15T00:00:00Z",
  "msg_id": "device-001-0001"
}
```

Status payloads use a small fixed vocabulary (`online`, `offline`)
in a `state` field. Command payloads name a `command` and a `msg_id`
so `command-status` can acknowledge by id. Field additions are
backward-compatible leaves. Renaming a field is a breaking change and
reopens Step 1. The example above was parse-checked as JSON during
toolkit creation. It was never published anywhere.

### Step 6 — Route the alternatives honestly

Record the HTTP or WebSocket decision per consumer. HTTP suits
request-response control paths and infrequent pulls. WebSocket suits
browser-side live views already holding a socket. MQTT suits
device-originated telemetry and intermittent publishers. Writing
"MQTT everywhere" or "HTTP everywhere" without this per-consumer
routing fails review. The routing table is part of the contract the
flow skill wires against.

## Evidence table

| Source | Claim it supports | Limit |
|---|---|---|
| Contract C1 (bibliography) | MQTT, HTTP, and WebSocket are the cited protocol choices. ESP32, Arduino, Raspberry Pi, ARM64, CircuitPython, and Linux are the cited device and stack classes. | C1 is a contract summary. No broker behavior, client library, or QoS wire semantics were sourced or tested. |
| Sandbox JSON parse (corpus C4) | The Step 5 example is syntactically valid JSON. | Syntax only. Parsing proves nothing about delivery, retention, or will behavior. |
| Taxonomy, QoS, retained, and will rules (this protocol) | A consistent design vocabulary for reviewers. | Proposals. Each choice needs sandbox or live evidence before it is a result. |

## Worked sandbox pattern (simulated, proposal)

Device `device-001` (ESP32 class, temperature sensor): publishes
`site/plant-a/device/device-001/telemetry/temperature` at QoS 0, no
retain, payload as in Step 5. Publishes retained `online` on `status`
at connect and registers the offline last will there. Accepts
`command/reboot` at QoS 1 and answers on `command-status/reboot` with
the same `msg_id`. Consumer routing: Node-RED subscribes telemetry
(MQTT), dashboard pulls history over HTTP. Status: design only,
`NOT EXECUTED` on any broker. The payload example parses as JSON.

## Output contract

A deliverable from this protocol is done only when it contains:

1. The rooted topic tree with the no-secrets-in-topics rule.
2. A QoS table where every signal carries its delivery-need reason.
3. Explicit retained and last-will decisions per topic kind.
4. Authentication roles by placeholder with per-device prefix rights.
5. The payload schema plus one simulated, parse-checked example.
6. The MQTT, HTTP, and WebSocket routing decision per consumer.
7. Status labels demoting every real-system verb to proposal.

## Anti-patterns and failure modes (stop)

- **Topic soup**: signals invented per message with no tree. Stop at
  Step 1 and reshape the contract.
- **QoS inflation**: QoS 2 (or exactly-once language) as a default.
  Stop and record the delivery need or demote the claim.
- **Retained telemetry by accident**: stale readings presented as
  current to late subscribers. Stop and justify or clear the retain.
- **Shared credential for all devices**: one identity publishing for
  the whole fleet. Stop and split per-device placeholders.
- **Broker fiction**: past-tense delivery verbs for a sandbox design.
  Stop and demote to `NOT EXECUTED` proposal tense.

## Cross-references

- `iot-flow-nodered` — wires flows against this topic and payload contract.
- `iot-provision-balena` — registers the devices that publish here.
- `etcher-flash-image` — images the device before it can publish.
- `references/bibliography.md` — corpus rows C1 and C4 and their limits.
