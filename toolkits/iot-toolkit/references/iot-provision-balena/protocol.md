# iot-provision-balena — protocol (SSOT)

## Purpose

Produce a sandbox provisioning plan for a balena fleet rollout. The plan
separates the three contract roles and keeps each step at the status
its evidence earns. balenaCloud is the fleet SaaS named in the
contract. balenaOS is the embedded operating system that ends up on
the device. balenaEtcher is the desktop app that writes the image,
and it belongs to `etcher-flash-image`, not to this protocol.

A finished plan answers five questions before any live run is proposed:
which fleet, which device class, which image, in what order the steps
run, and what read-back evidence a live run would owe. It never answers
the sixth question ("did it provision?") from plan output alone.

## When / when not

**Use when** a fleet or device rollout needs an ordered, reviewable
plan, an inventory template, or a dry-run checklist for a balenaCloud
fleet with balenaOS devices.

**Do not use when** the task is flashing media (route to
`etcher-flash-image`), MQTT design (route to `embedded-protocol-mqtt`),
flow work (route to `iot-flow-nodered`), or framework selection
(outside this toolkit by contract).

## Inputs (minimum)

- Fleet placeholder name (for example `example-fleet`). Real account
  identifiers are never required for a sandbox plan.
- Device class from the contract citation list (Raspberry Pi class,
  ARM64 class, ESP32 class, Arduino class) or `unspecified`.
- Image identification the operator will supply at run time. The plan
  records the slot, not a version claim.
- Credential needs listed by name only. Values arrive at run time
  through the operator channel and never enter the plan.
- Sandbox boundary statement. The default boundary excludes live
  accounts, live devices, live brokers, and removable media.

## Execution status (mandatory on every step)

Use the vocabulary from the toolkit README. The default for every
provisioning step in this protocol is `NOT EXECUTED`. A step may be
marked `SANDBOX` only when it ran locally on placeholder data, and the
deliverable must name the local check that ran. `VERIFIED LIVE`
requires attached read-back evidence from a real system, which a run
of this protocol does not produce by itself.

## Workflow

### Step 1 — Name the three roles in the plan header

Open the deliverable with a three-row header. Row one names the fleet
SaaS (balenaCloud). Row two names the embedded OS (balenaOS). Row
three names the desktop flashing app (balenaEtcher) and points to
`etcher-flash-image`. A plan whose header merges any two rows fails
review. This header is the cheapest guard against the most common
error in this domain.

### Step 2 — Inventory fleets and devices as placeholders

Build two tables. The fleet table carries: fleet placeholder, device
class, image slot, device count planned, and owner placeholder. The
device table carries: device placeholder (for example `device-001`),
hardware class, intended role, and registration stage. Stages are
`planned`, `imaged` (operator-reported only), `registered` (read-back
required), and `online` (read-back required). A row may not skip a
stage, and stages past `planned` start at `NOT EXECUTED` or
`OPERATOR-REPORTED` until read-back evidence is attached.

### Step 3 — Fix the step order and its dependencies

The sandbox order is fixed and each arrow states its dependency:

1. Create or select the fleet placeholder (`NOT EXECUTED` live).
2. Select the device class and the image slot for that fleet.
3. Flash media with balenaEtcher (route to `etcher-flash-image`).
   Status stays `NOT EXECUTED` in this plan.
4. Boot the device from the flashed media (operator step, not run here).
5. Register the booted device into the fleet (`NOT EXECUTED` live).
6. Read back fleet membership and device state. Only this read-back
   may raise a later status claim, and it happens in the live run.

Reversing steps 3 and 5 is the classic plan defect. Registration
presupposes a booted device, so the plan must show flash-then-boot-
then-register, even when every step is sandbox-only.

### Step 4 — Handle credentials by placeholder name

List each credential the live run would need by role name only, such
as `fleet-api-token` or `device-registration-credential`. The plan
records who supplies it and where it is entered, never its value.
Rules: placeholders look like `<REDACTED>`, tokens never appear in
inventory tables, screenshots, or flow exports, and a plan that
contains a real-looking secret fails review until the value is
removed and the incident is noted in the deliverable.

### Step 5 — State the live-run evidence debt

Close the sandbox plan with an evidence-debt table. Each row names a
provisioning claim the live run intends to make, the read-back that
would prove it (fleet device list entry, device state signal, fleet
configuration read), and the current status (`NOT EXECUTED`).
The live operator fills the debt table from current vendor
documentation at run time, because this toolkit asserts no console
path, CLI flag, or API route (see `references/bibliography.md`).

### Step 6 — Hand off sideways, not downward

End with routing lines, not with an execution claim. Flashing goes to
`etcher-flash-image`. Messaging design goes to
`embedded-protocol-mqtt`. Flow deployment design goes to
`iot-flow-nodered`. Each handoff names the artifact the receiving
protocol consumes (image slot, device placeholder, topic contract).

## Evidence table

| Source | Claim it supports | Limit |
|---|---|---|
| Contract C1 (bibliography) | balenaCloud is the fleet SaaS role, balenaOS is the embedded OS role, and balenaEtcher is the separate desktop flashing app. Cited device classes include Raspberry Pi and ARM64. | C1 is a contract summary of the macro-plan. No console surface, API, or CLI behavior is sourced. |
| Step order in Step 3 | Flash precedes boot precedes registration in a plan. | Order is a planning dependency stated by this protocol. It is a proposal until a live run reads it back. |
| Status vocabulary (README) | Every step carries `NOT EXECUTED` by default in sandbox work. | Vocabulary discipline only. It proves no outcome. |

## Worked sandbox pattern (simulated, proposal)

Fleet plan header: fleet SaaS = balenaCloud (`example-fleet`), embedded
OS = balenaOS (image slot `balenaos-image-slot`), desktop flashing =
balenaEtcher via `etcher-flash-image`.

Device rows (all `planned`, all `NOT EXECUTED`): `device-001`,
Raspberry Pi class, sensor gateway role. `device-002`, ARM64 class,
sensor gateway role. Fleet count planned: 2. Credential roles listed:
`fleet-api-token` (operator supplied, `<REDACTED>`). Evidence debt:
"device-001 registered" owed a fleet device-list read-back, status
`NOT EXECUTED`. This pattern is simulated. Nothing was registered.

## Output contract

A deliverable from this protocol is done only when it contains:

1. The three-role header from Step 1.
2. Fleet and device inventory tables with stages and statuses.
3. The fixed step order with named dependencies.
4. Credential roles by placeholder name, with no values.
5. The evidence-debt table for the future live run.
6. Sideways handoffs to the three sibling skills.
7. An uncertainty list naming every vendor-specific detail left for
   run-time documentation.

## Anti-patterns and failure modes (stop)

- **Brand merge** ("provision it with balena"): stop and rewrite with
  the three roles named. The merged sentence hides the failing step.
- **Stage skipping**: a device marked `registered` with no imaged and
  booted predecessor. Stop and demote the row to `planned`.
- **Secret in the plan**: any token-shaped value in a table or export.
  Stop, remove the value, and note the removal.
- **Status inflation**: `VERIFIED LIVE` from a sandbox table. Stop and
  reset the claim to `NOT EXECUTED` or `SANDBOX` with its local check.
- **Vendor detail invention**: an asserted console path or CLI flag.
  Stop and replace it with a run-time documentation gap.

## Cross-references

- `etcher-flash-image` — the desktop flashing step this plan depends on.
- `embedded-protocol-mqtt` — messaging the registered device will use.
- `iot-flow-nodered` — flows that consume device telemetry.
- `references/bibliography.md` — corpus row C1 and its limits.
