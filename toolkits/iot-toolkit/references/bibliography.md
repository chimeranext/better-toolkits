# bibliography — iot-toolkit v0.1.0 source corpus

This file is the complete evidence base for v0.1.0 claims. If a claim in
a protocol cannot be traced to a row below, the protocol text treats it
as a labeled proposal or drops it. No row was fetched, scraped, or
executed during toolkit creation unless the row says so.

## Corpus

| ID | Source | Supports | Limit |
|---|---|---|---|
| C1 | Subordinate contract `subordinate-iot-toolkit.md` (Wave 3-J), worktree root. It summarizes macro-plan §5 Phase 6.3 and §10 position 3. | Toolkit separation by tool nature (balenaCloud fleet SaaS, balenaOS embedded OS, balenaEtcher desktop flashing app like Rufus). Cited stack: Node-RED, JavaScript, Bash, balenaCloud, CircuitPython, Linux. Cited protocols: MQTT, HTTP, WebSocket. Cited target classes: ESP32, ARM64, Arduino, Raspberry Pi. Claimed scope, out-of-scope list, skill names, and tags (FLT, IMG, PRT, FLW). Evidence path and no-push rule. | The macro-plan itself was not present as a file in this worktree at creation time. A content search for the mechatronics citation terms returned no matches in tracked worktree files. C1 is therefore a contract summary of the macro-plan, not the macro-plan text. Section wording beyond the summary is not quoted or reconstructed. |
| C2 | Peer toolkit pattern in this repository: `toolkits/pricing-strategies-toolkit/` (package catalog shape, plugin manifest shape, thin `SKILL.md` shim plus `references/<name>/protocol.md` layout, README index style). | Layout, catalog format, manifest fields, and protocol shape only. | Pattern source only. No pricing content, evidence base, or claim is reused. The `logistics-toolkit` manifest in the same repository corroborates the author, homepage, repository, and license fields mirrored in `plugin.json`. |
| C3 | Repository validators, run locally during creation: `toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py`, `.github/scripts/check-skills-catalog.py`, `.github/scripts/marketplace_versioning.py sync`, and `openspec validate`. | The validation results recorded in `openspec/changes/add-iot-toolkit/evidence/evidence-iot-toolkit.md`. | Validators check structure and catalog consistency. They do not test any balena, MQTT, or Node-RED behavior. |
| C4 | Local sandbox JSON parse check, run during creation. The check read the JSON code fences in the MQTT and Node-RED protocols and parsed each fence with Python `json`. | The statement that every fenced example labeled `json` in those protocols is syntactically valid JSON. | Syntax only. A parsed payload or flow proves nothing about a broker, a device, or a Node-RED runtime. Results are recorded in the evidence file. |

## Explicitly not in the corpus

- No balenaCloud console, API, or CLI documentation was consulted.
  Console paths, button labels, CLI flags, plan names, and version
  numbers for balenaCloud, balenaOS, and balenaEtcher are therefore
  never asserted. Protocols describe steps in product-neutral words
  (register, image, flash, read back) and mark vendor-specific detail
  as a gap for the operator run to fill from current vendor docs.
- No MQTT specification text, broker documentation, or Node-RED
  documentation was consulted. Protocol guidance uses the generic
  concepts the contract names (MQTT as a protocol choice among MQTT,
  HTTP, and WebSocket) plus widely generic messaging practice, and
  labels each concrete design as a proposal to validate in sandbox.
- No device was present. ESP32, Arduino, Raspberry Pi, and ARM64
  appear only as target classes cited by C1. No pinout, power budget,
  toolchain command, or firmware detail is asserted for any of them.
- No URLs are listed. The corpus contains no verified vendor URL, so
  this bibliography invents none.

## How claims inherit limits

- A protocol step that needs a vendor-specific detail writes "fill
  from current vendor documentation at run time" instead of naming a
  menu or a flag. The limit travels with the step.
- A worked example is labeled simulated or proposal in its caption.
  Example fleets, topics, payloads, and flows use placeholder names
  (`example-fleet`, `device-001`) and placeholder credentials.
- The status vocabulary in `README.md` bounds every execution claim.
  Creation of this toolkit reached `SANDBOX` only for the C4 parse
  check. All provisioning and flashing steps remain `NOT EXECUTED`.
