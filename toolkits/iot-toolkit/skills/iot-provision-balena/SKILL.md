---
name: iot-provision-balena
version: 0.1.0
description: >
  Plans balenaCloud fleet and balenaOS device provisioning in sandbox:
  fleet and device inventory, image and registration order, credential
  handling by placeholder, and the read-back evidence a live run owes.
  balenaCloud is the fleet SaaS and balenaOS is the embedded OS. Use when
  the user asks to "provision a balena fleet", "register a device in
  balenaCloud", "roll out balenaOS", "aprovisionar una flota balena",
  "registrar un dispositivo", "provision devices", or needs a fleet
  rollout plan before touching a real account. Never claims provisioning
  that was not executed and read back.
---

# iot-provision-balena

Read and follow [`references/iot-provision-balena/protocol.md`](../../references/iot-provision-balena/protocol.md) (protocol SSOT). Scope: fleet provisioning plans and sandbox evidence only. It does not flash media (use `etcher-flash-image`), does not design the device protocol (use `embedded-protocol-mqtt`), and does not deploy flows (use `iot-flow-nodered`).
