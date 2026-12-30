---
name: etcher-flash-image
version: 0.1.0
description: >
  Plans a balenaEtcher desktop flash of an OS image to USB or SD media:
  image verification first, exact removable target naming, destructive
  overwrite warning, and operator read-back for a completed flash.
  balenaEtcher is a workstation app like Rufus, not a fleet service and
  not the embedded OS. Use when the user asks to "flash an image with
  Etcher", "grabar la imagen con Etcher", "flashear la SD", "write balenaOS
  to a Raspberry Pi card", "quemar la imagen", or needs a safe flashing
  checklist. Never claims a flash that was not executed and confirmed.
---

# etcher-flash-image

Read and follow [`references/etcher-flash-image/protocol.md`](../../references/etcher-flash-image/protocol.md) (protocol SSOT). Scope: desktop flashing plans and checklists only. It does not create fleets or register devices (use `iot-provision-balena`) and it does not choose or verify a vendor image beyond the checks the operator supplies.
