# Skill `domain-capture-and-decode-hardware-signals` — protocol SSOT

## Purpose

Capture and decode hardware signals and USB traffic (logic analyzers, protocol decoders, USB 2.0 captures).

## Authorization gate

Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary. Every workflow below assumes that gate (Personal monolith §0).

## When to use / when not

**Use when:** the question is on the wire/pins (bus transactions, USB descriptors/fields) from authorized hardware captures.

**When not:** usb-rea is alpha without physical-device validation (source index): its inferred fields/dissectors/drivers need validation against labeled captures.

## Agent workflow

1. Authorize and scope the hardware/capture; record capture device, channels, sampling, and target firmware/driver versions.
2. Logic-analyzer/protocol work: sigrok (signal tools + protocol decoders for logic analyzers and related hardware).
3. USB 2.0: Packetry (Cynthion captures + offline PCAP LINKTYPE_USB_2_0).
4. Inferring USB fields from labeled actions: usb-rea (frame-number evidence; generates pyusb drivers + Wireshark Lua dissectors; Python 3.10+; Linux usbmon+dumpcap/tshark or Windows USBPcap capture stack). Treat generated code as draft until validated on a physical device.
5. Record the artifact hash (SHA-256), tool name/version, exact command or MCP call, and output files before interpreting results.
6. Separate observed output from inference; mark guessed names, inferred types, and emulator-only behavior as inference.

## Tool table

Tool descriptions are the morluto/awesome-reverse-engineering one-liners (or the Personal-source note where marked); no capability beyond the cited description is claimed. Agent surface prefers CLI/headless/MCP; GUI-only steps are flagged.

| Tool | Description (source one-liner) | Agent surface |
| --- | --- | --- |
| sigrok | Signal analysis tools and protocol decoders for logic analyzers and related hardware. | tool suite (logic analyzers, protocol decoders) |
| Packetry | USB 2.0 protocol analyzer for Cynthion captures and offline PCAP files using the LINKTYPE_USB_2_0 format. | application (USB 2.0 analyzer) |
| usb-rea | Infers USB protocol fields, counters, checksums, and multi-packet commands from captures of labelled actions, with frame-number evidence, and generates pyusb driver code and Wireshark Lua dissectors; requires Python 3.10+, with usbmon plus dumpcap/tshark on Linux or USBPcap on Windows for capture, and remains alpha without physical-device validation. | tool (alpha; capture stack required) |

## Evidence to record

- Artifact path, size, SHA-256 (`sha256sum <artifact>`), file/tool versions, and exact commands or MCP calls.
- Capture files + device/config evidence, decoder outputs with channel/timestamp mapping, usb-rea frame-number evidence per inferred field.
- Inferred vs observed separation: guessed names, inferred types, and emulator/model-only behavior are labeled inference, never fact.

## Limits

Capture-hardware and host-stack prerequisites per tool; alpha maturity (usb-rea) means inferred semantics are hypotheses until device-validated. No total-recovery guarantee applies across this toolkit: coverage is tool- and version-dependent (Personal §5).

## Cross-references

[`domain-emulate-and-interact-with-external-devices`](../domain-emulate-and-interact-with-external-devices/protocol.md); [`protocol-decode-and-fuzz-message-formats`](../protocol-decode-and-fuzz-message-formats/protocol.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow the protocol SSOT:

[`references/domain-capture-and-decode-hardware-signals/protocol.md`](../../references/domain-capture-and-decode-hardware-signals/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
