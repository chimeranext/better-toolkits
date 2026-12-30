---
name: embedded-protocol-mqtt
version: 0.1.0
description: >
  Designs MQTT for constrained IoT devices: topic taxonomy, QoS choice,
  retained messages, last-will handling, authentication by placeholder,
  and payload schemas, with HTTP or WebSocket as stated alternatives.
  Use when the user asks to "design MQTT topics", "diseñar los topics
  MQTT", "choose QoS", "publish telemetry from an ESP32 or Arduino",
  "last will", "retain message", or needs a device messaging contract
  before firmware or flow work. Output is a sandbox design, never a
  live broker result.
---

# embedded-protocol-mqtt

Read and follow [`references/embedded-protocol-mqtt/protocol.md`](../../references/embedded-protocol-mqtt/protocol.md) (protocol SSOT). Scope: messaging contract design for constrained-class devices (ESP32, Arduino, CircuitPython, Linux hosts). It does not provision fleets (use `iot-provision-balena`) and does not build the Node-RED wiring (use `iot-flow-nodered`, which consumes this contract).
