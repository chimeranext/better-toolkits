---
name: iot-flow-nodered
version: 0.1.0
description: >
  Inventories, reviews, and sandbox-designs Node-RED flows for IoT work:
  node wiring, JavaScript function nodes, Bash exec nodes, credential
  nodes, and MQTT wiring against a stated topic contract. Use when the
  user asks to "review my Node-RED flow", "revisar el flujo Node-RED",
  "build a flow for telemetry", "function node", "exec node", or needs a
  flow JSON plan that stays in sandbox until an operator deploys it.
  Never claims a deploy that was not executed and read back.
---

# iot-flow-nodered

Read and follow [`references/iot-flow-nodered/protocol.md`](../../references/iot-flow-nodered/protocol.md) (protocol SSOT). Scope: Node-RED flow inventory, review, and sandbox design. The MQTT contract it wires comes from `embedded-protocol-mqtt`. Fleet provisioning stays with `iot-provision-balena` and media flashing stays with `etcher-flash-image`.
