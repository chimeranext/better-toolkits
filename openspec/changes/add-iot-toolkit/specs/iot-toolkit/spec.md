# iot-toolkit Specification

## Purpose

Four flat IoT skills in `iot-toolkit`, sandbox-first: a fleet
provisioning plan, a desktop flashing plan, an MQTT design, and a
Node-RED flow review. The toolkit keeps balenaCloud (fleet SaaS),
balenaOS (embedded OS), and balenaEtcher (desktop flashing app) as
three distinct roles in every artifact. Every requirement below is
bounded by the separation and evidence-discipline requirement at the
end.

## ADDED Requirements

### Requirement: Plan balena fleet provisioning in sandbox

The toolkit SHALL provide `iot-provision-balena`: a plan that names
the fleet SaaS role (balenaCloud), the embedded OS role (balenaOS),
and the desktop flashing role separately, inventories fleets and
device placeholders with a stage per device, fixes the order flash
then boot then register with flash owned by `etcher-flash-image`,
lists credential needs by placeholder name only, carries an
evidence-debt table for the future live run, and labels every live
step `NOT EXECUTED` until a read-back exists.

#### Scenario: Plan requested for a two-device fleet

- **WHEN** an operator asks for a balenaCloud fleet plan for two
  Raspberry Pi class devices
- **THEN** the deliverable shows the three-role header, two device
  rows at stage `planned`, the flash-boot-register order, credential
  roles as placeholders, and handoffs to the flashing and protocol
  skills, with no step marked executed

#### Scenario: Registration claimed from a table

- **WHEN** a draft marks a device `registered` from plan output alone
- **THEN** the protocol demotes the row to `planned` and records the
  missing fleet read-back in the evidence-debt table

### Requirement: Plan desktop image flashing with Etcher

The toolkit SHALL provide `etcher-flash-image`: a balenaEtcher
desktop plan that identifies the image slot and its checksum status
without inventing a checksum, names the exact removable target plus
near-miss targets, states the destructive overwrite warning with an
acknowledgement slot, describes the workstation sequence in
product-neutral words, and reserves operator read-back slots that
stay blank while the plan is sandbox-only.

#### Scenario: Operator names an SD card for device-001

- **WHEN** an operator asks to flash the card intended for a named
  device placeholder
- **THEN** the plan names that card as the sole target, lists the
  system drive and other media as near misses, shows the overwrite
  warning, and keeps final status `NOT EXECUTED`

#### Scenario: Flash described as already done

- **WHEN** a draft says "flash the card" in result tense
- **THEN** the protocol rewrites the step as a plan action with status
  `NOT EXECUTED` pending operator read-back

### Requirement: Design MQTT for constrained devices

The toolkit SHALL provide `embedded-protocol-mqtt`: one rooted topic
tree with device identity in the topic and no secrets in topics, a
QoS choice per signal tied to a recorded delivery need, explicit
retained-message and last-will decisions, per-device credential
placeholders with prefix publish rights, a JSON payload schema with
one simulated example, and a routing decision that assigns MQTT,
HTTP, or WebSocket per consumer instead of defaulting to one protocol.

#### Scenario: Temperature telemetry from an ESP32 class device

- **WHEN** a constrained device will publish periodic temperature
  readings where the latest value wins
- **THEN** the design assigns the telemetry topic at QoS 0 without
  retain, keeps retained `online` status on the status topic with a
  last will, and marks the design `NOT EXECUTED` on any broker

#### Scenario: Exactly-once promised to a consumer

- **WHEN** a draft promises exactly-once delivery end to end
- **THEN** the protocol rejects the promise and requires a stated
  dedupe or idempotence mechanism keyed by message id

### Requirement: Review Node-RED flows against the topic contract

The toolkit SHALL provide `iot-flow-nodered`: a node inventory grouped
by inputs, transforms, and side effects, wiring findings checked
against the `embedded-protocol-mqtt` contract, a code read of every
JavaScript function node, a privileged-entry-point review of every
Bash exec node, credential posture reported as set or unset without
values, simulated flow designs labeled as such, and a closing deploy
gate that records human approval and runtime read-back as outstanding.

#### Scenario: Export contains an exec node with a secret argument

- **WHEN** a supplied flow export carries a credential-shaped value
  in an exec node argument
- **THEN** the review stops at the exec finding, reports the credential
  posture without printing the value, and requires a stripped
  re-export plus rotation guidance before any deploy gate can pass

#### Scenario: New telemetry flow requested

- **WHEN** an operator asks for a new telemetry flow
- **THEN** the deliverable presents a minimal simulated flow checked
  against the topic contract, parse-checked as JSON syntax only, with
  deploy status `NOT EXECUTED`

### Requirement: Separation and evidence discipline

The toolkit SHALL keep balenaCloud (fleet SaaS), balenaOS (embedded
OS), and balenaEtcher (desktop flashing app) separate in every
artifact, SHALL label every execution claim with one status from the
README vocabulary (`NOT EXECUTED`, `SANDBOX`, `OPERATOR-REPORTED`,
`VERIFIED LIVE`), SHALL NOT claim provisioning, flashing, publishing,
or deploying that was not executed and read back, SHALL NOT assert a
vendor console path, CLI flag, API route, version, price, or URL
beyond the contract corpus in `references/bibliography.md`, SHALL NOT
store a credential value in any deliverable, and SHALL NOT touch the
root marketplace registry or claim software-frameworks scope.

#### Scenario: A claim exceeds the corpus

- **WHEN** a draft asserts a balenaEtcher menu path or a broker flag
  that the corpus does not supply
- **THEN** the protocol replaces the assertion with a run-time
  documentation gap and keeps the step at `NOT EXECUTED`

#### Scenario: Roles merged in one sentence

- **WHEN** a draft says to provision a device "with balena" without
  naming fleet, OS, and flashing steps
- **THEN** the protocol rewrites the sentence with the three roles
  named before the step can pass review
