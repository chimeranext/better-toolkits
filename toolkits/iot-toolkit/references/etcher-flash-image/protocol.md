# etcher-flash-image — protocol (SSOT)

## Purpose

Produce a safe, reviewable flashing plan for a desktop operator. The
tool in the contract citation is balenaEtcher, a desktop application
for writing an image to USB or SD media, described in the contract in
the manner of Rufus. It is a workstation app. It is not the fleet SaaS
(balenaCloud) and it is not the embedded OS (balenaOS). This protocol
plans the workstation step only. It runs no flash.

The output answers, before any media is touched: which image file,
verified how, to which named removable target, with what overwrite
warning acknowledged, and what read-back the operator owes afterward.

## When / when not

**Use when** an operator needs a balenaEtcher checklist for an image
and a USB or SD target, a pre-flash verification pass, or a post-flash
confirmation record template.

**Do not use when** the task is fleet creation or device registration
(route to `iot-provision-balena`), image building or image selection
claims beyond operator-supplied identification, or any instruction to
summarize a flash as done without operator read-back.

## Inputs (minimum)

- Image slot: file name or placeholder the operator will supply. A
  checksum value is recorded only if the operator supplies one.
- Target slot: physical medium description the operator will confirm
  at the workstation (for example "the SD card labeled for
  `device-001`"). Capacity claims stay operator-supplied.
- Device placeholder from `iot-provision-balena` (for example
  `device-001`) so the flashed card joins the fleet plan by name.
- Confirmation that the target holds no needed data, or an explicit
  stop. The default answer is stop.

## Execution status (mandatory on every step)

Use the vocabulary from the toolkit README. Every flashing step here
starts at `NOT EXECUTED`. A completed flash can be reported only as
`OPERATOR-REPORTED` from the operator's own confirmation, and it rises
to `VERIFIED LIVE` only with attached read-back such as a verified
target state. This protocol itself flashes nothing, so its own
ceiling is `NOT EXECUTED` for the flash and `SANDBOX` only for local
checks such as parsing an example checklist.

## Workflow

### Step 1 — Identify the image before any tool step

Record the image slot exactly as the operator names it. If the
operator supplies a checksum, record the algorithm name beside the
value and mark the verification step as operator-side work. If no
checksum is supplied, write "checksum not supplied" and keep the gap
visible. Never invent a checksum, a file size, or a version string.
An image that cannot be named cannot be flashed under this protocol.

### Step 2 — Name the exact removable target

The target is one physical medium, named by its operator description
and its intended device placeholder. The plan lists near-miss targets
the operator must not pick (the workstation system drive, a data USB
stick, a card belonging to another device placeholder). Target naming
happens before the tool opens. A plan that says "a USB drive" without
which one and whose it is fails review.

### Step 3 — State the destructive warning and get acknowledgement

Flashing overwrites the target medium. The deliverable carries the
warning in plain words near the top: every existing file on the named
target will be destroyed by a real flash. The operator acknowledges
the named target and the overwrite before Step 4 is even described as
actionable. No acknowledgement, no proceed recommendation. This
protocol recommends steps, it never performs them.

### Step 4 — Describe the desktop sequence in product-neutral words

The sandbox sequence, with vendor detail left as run-time gaps:

1. Open the desktop flashing application on the workstation.
2. Select the verified image from Step 1.
3. Select the named target from Step 2.
4. Start the flash and wait for the application to report completion.
5. Eject the medium through the operating system path.
6. Confirm the result with the operator read-back from Step 5.

Menu paths, button labels, and CLI equivalents are not asserted.
The live operator fills them from current vendor documentation,
because the corpus for v0.1.0 contains none (see bibliography).

### Step 5 — Define the completion read-back

A flash claim owes at least one read-back. Acceptable read-backs, in
ascending strength: the application completion report as noted by the
operator (`OPERATOR-REPORTED`), a target re-listing showing the medium
presenting as the flashed image volume (`OPERATOR-REPORTED` with
detail), or a boot attempt observed by the operator (`OPERATOR-REPORTED`
until the fleet read-back in `iot-provision-balena` confirms the device).
The deliverable template includes slots for each, all blank in sandbox.

### Step 6 — Record and hand off

The record template carries: image slot, checksum status, target
description, device placeholder, acknowledgement state, completion
read-back slots, and final status. Hand the record to
`iot-provision-balena`, where the flashed medium becomes the imaged
stage of a device row. The handoff states `NOT EXECUTED` until the
operator fills the read-back slots.

## Evidence table

| Source | Claim it supports | Limit |
|---|---|---|
| Contract C1 (bibliography) | balenaEtcher is a desktop flashing app for images to USB or SD, in the manner of Rufus. It differs by kind from balenaCloud (fleet SaaS) and balenaOS (embedded OS). | C1 is a contract summary. No window layout, menu path, or CLI flag is sourced. |
| Destructive-warning rule (this protocol) | A real flash destroys prior contents of the named target. | Planning rule and proposal. The acknowledgement is operator evidence, not toolkit evidence. |
| Status vocabulary (README) | Flash steps start at `NOT EXECUTED` and need operator read-back. | Vocabulary discipline only. It proves no flash occurred. |

## Worked sandbox pattern (simulated, proposal)

Image slot: `balenaos-image-slot` (operator file name pending).
Checksum status: not supplied. Target: "SD card labeled for
`device-001`". Near-miss targets: workstation system drive, data USB
stick. Warning acknowledged: no (sandbox). Sequence: Steps 1 to 6
described, none executed. Completion read-back slots: blank. Final
status: `NOT EXECUTED`. This pattern is simulated. No media was
written, selected, or ejected.

## Output contract

A deliverable from this protocol is done only when it contains:

1. The named image slot and its checksum status (supplied or gap).
2. The exact named target plus the near-miss target list.
3. The destructive warning with acknowledgement state.
4. The product-neutral desktop sequence with vendor-detail gaps.
5. The completion read-back slots, blank while sandbox.
6. The record template and the handoff status to fleet provisioning.
7. An uncertainty list for every operator-supplied fact still owed.

## Anti-patterns and failure modes (stop)

- **Flashed in the plan tense**: writing "flash the card" as a result.
  Stop and rewrite with `NOT EXECUTED` until read-back exists.
- **Vague target**: "any USB stick". Stop and name the one medium,
  its owner placeholder, and its near misses.
- **Invented checksum**: a hash the operator never supplied. Stop,
  delete it, and record the gap.
- **Silent overwrite**: a sequence with no warning or acknowledgement.
  Stop at Step 3.
- **Role swap**: calling the desktop app the fleet or the OS. Stop
  and apply the three-role header from `iot-provision-balena`.

## Cross-references

- `iot-provision-balena` — consumes the flashed medium as the imaged stage.
- `embedded-protocol-mqtt` — messaging for the device the card will boot.
- `iot-flow-nodered` — downstream flow execution after registration.
- `references/bibliography.md` — corpus row C1 and its limits.
