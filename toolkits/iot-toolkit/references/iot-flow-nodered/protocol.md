# iot-flow-nodered — protocol (SSOT)

## Purpose

Inventory, review, and sandbox-design Node-RED flows for IoT work. The
contract cites Node-RED with JavaScript and Bash as its scripting
surface. This protocol treats a flow as code under review: nodes are
inventoried, wiring is checked against the MQTT contract from
`embedded-protocol-mqtt`, JavaScript function nodes are read as code,
Bash exec nodes are treated as privileged shell entry points, and
credential nodes are checked for secret-shaped values. Output is a
review or a sandbox flow design. No deploy, import to a live editor,
or exec run is claimed.

## When / when not

**Use when** a Node-RED flow export needs inventory or review, a new
telemetry or command flow needs sandbox design, or function and exec
nodes need a safety read before anyone proposes a deploy.

**Do not use when** the topic contract itself is undesigned (route to
`embedded-protocol-mqtt` first), the task is fleet provisioning or
flashing, or the request assumes this toolkit executes flows. It does
not run Node-RED.

## Inputs (minimum)

- Flow artifact: an exported flow JSON (or node list) supplied by the
  operator, or an empty-page start with only a written intent.
- The MQTT topic and payload contract from `embedded-protocol-mqtt`,
  or an explicit gap note where that contract does not exist yet.
- Node inventory facts the export itself may not carry: intended
  runtime host class (Linux host class is the contract citation) and
  deploy target placeholder. Live editor URLs are never required.
- Sandbox boundary. The default boundary forbids live deploy and live
  exec. Reviews read exports. Designs stay on paper and in parse checks.

## Execution status (mandatory on every claim)

Review findings about a supplied export are `SANDBOX` when they were
computed locally from that export (node counts, wiring checks, JSON
parse). Design statements about a future flow are proposals. Deploy,
exec, publish, and subscribe verbs about a real runtime carry
`NOT EXECUTED`. A review that reads as a deploy report fails review.

## Workflow

### Step 1 — Inventory the flow before judging it

From the export, list every node with its type, a stable local id, its
wires, and its role in one plain phrase. Group the inventory as:
inputs (by protocol), transforms (JavaScript function nodes and core
nodes), side effects (exec nodes, writes, publishes), and outputs.
A flow that cannot be inventoried from its export cannot be reviewed.
Say so and stop at the inventory gap.

### Step 2 — Check wiring against the MQTT contract

Every MQTT in or out node gets checked against the contract topics:
publish topics must exist in the tree from `embedded-protocol-mqtt`,
subscription wildcards must match the contract intent, and payload
fields consumed by function nodes must exist in the payload schema.
Mismatches are findings with node ids. A flow wired to invented
topics is redesign work, not a review pass.

### Step 3 — Read JavaScript function nodes as code

For each function node record: inputs read, properties written, error
paths, and any secret-shaped literal. Flag global state that couples
nodes invisibly, unbounded loops or delays, and payload parsing that
assumes fields the schema forbids. The worked example below shows the
expected node shape. Function code is reviewed text here. It is not
executed by this protocol, so findings stay `SANDBOX` at best.

```javascript
const expected = ["device", "signal", "value", "unit", "ts", "msg_id"];
const missing = expected.filter((f) => msg.payload[f] === undefined);
if (missing.length > 0) {
  node.warn("missing fields: " + missing.join(", "));
  return null;
}
return msg;
```

### Step 4 — Treat Bash exec nodes as privileged entry points

Every exec node is listed with the exact command argument it carries.
Rules: no secret-shaped argument, no credential interpolation into a
shell string, no network fetch piped into a shell, and no exec node
whose purpose cannot be stated in one sentence. An exec node that
fails any rule is a stop finding. The fix is a safer node shape or a
human-run script, never a quieter command string.

### Step 5 — Inspect credential nodes without reading secrets aloud

List credential-bearing nodes by type and name only. Report each value
as set or unset, never as the value itself. A flow export containing a
secret-shaped value fails review until the operator re-exports with
credentials stripped and rotates anything that was shared. This
protocol never prints, copies, or validates a credential value, in
sandbox or live.

### Step 6 — Design new flows in sandbox shape first

New work starts as a minimal simulated flow. Example telemetry flow,
labeled simulated and never deployed:

```json
[
  {
    "id": "flow-telemetry-example",
    "type": "tab",
    "label": "telemetry-example",
    "disabled": false
  },
  {
    "id": "node-mqtt-in-example",
    "type": "mqtt in",
    "z": "flow-telemetry-example",
    "name": "telemetry-in",
    "topic": "site/plant-a/device/+/telemetry/+",
    "qos": "0",
    "datatype": "json",
    "wires": [["node-validate-example"]]
  },
  {
    "id": "node-validate-example",
    "type": "function",
    "z": "flow-telemetry-example",
    "name": "validate-fields",
    "func": "see Step 3 example",
    "wires": [[]]
  }
]
```

The example was parse-checked as JSON during toolkit creation.
Parsing validates syntax only. It does not import, deploy, subscribe,
or execute the function body anywhere.

### Step 7 — Close with findings, risks, and a deploy gate

End every review or design with: node inventory, contract findings,
exec-node findings, credential posture, open gaps, and a deploy gate
statement. The deploy gate names the human approval and the live
read-back a real deploy would owe, and records both as outstanding
(`NOT EXECUTED`). A sandbox design that omits the gate invites an
unreviewed deploy and fails review.

## Evidence table

| Source | Claim it supports | Limit |
|---|---|---|
| Contract C1 (bibliography) | Node-RED, JavaScript, and Bash are the cited stack for flow work. MQTT topics come from the sibling protocol. Linux hosts are the cited runtime class. | C1 is a contract summary. Node types in examples are generic flow vocabulary, and no runtime behavior was sourced or executed. |
| Sandbox JSON parse (corpus C4) | The Step 6 example is syntactically valid JSON. | Syntax only. It proves nothing about import, wiring at runtime, or execution. |
| Review rules (this protocol) | Exec nodes and credential nodes carry the stated review obligations. | Proposal discipline. Findings become results only when computed from a supplied export. |

## Worked sandbox pattern (simulated, proposal)

Supplied export (simulated): one `mqtt in` node subscribed to `site/plant-a/device/+/telemetry/+`, one function node, one `exec` node running a reporting shell command, one credential node (broker credentials, not shown). Findings: wiring matches the contract (Step 2 pass), function node drops payloads missing schema fields (Step 3 note), exec node purpose stated in one sentence with no secret argument (Step 4 pass with deploy-gate caution), credential values absent from export (Step 5 pass). Deploy gate: outstanding human approval and runtime read-back. Status: review `SANDBOX`, deploy `NOT EXECUTED`. Nothing was imported or run.

## Output contract

A deliverable from this protocol is done only when it contains:

1. The node inventory grouped by inputs, transforms, and side effects.
2. Per-node MQTT contract findings with node ids.
3. A JavaScript function-node read covering inputs, writes, and errors.
4. The exec-node list with command purpose and safety verdicts.
5. Credential posture stated without any value.
6. Any new flow in sandbox shape, labeled simulated.
7. The deploy gate with approval and read-back marked outstanding.

## Anti-patterns and failure modes (stop)

- **Deploy by implication**: sandbox text that reads as a live deploy.
  Stop and demote every runtime verb to `NOT EXECUTED`.
- **Invisible exec**: a shell command buried in a node with no stated
  purpose. Stop at Step 4.
- **Secret in the export**: a credential value inside shared JSON.
  Stop, strip, and note the rotation need.
- **Contract-free wiring**: topics invented inside the flow. Stop and
  route to `embedded-protocol-mqtt`.
- **Black-box function node**: code nobody on the team can state in
  one sentence. Stop until the owner explains or replaces it.

## Cross-references

- `embedded-protocol-mqtt` — supplies the topic and payload contract.
- `iot-provision-balena` — registers the devices whose topics are wired.
- `etcher-flash-image` — images devices before any flow endpoint exists.
- `references/bibliography.md` — corpus rows C1 and C4 and their limits.
