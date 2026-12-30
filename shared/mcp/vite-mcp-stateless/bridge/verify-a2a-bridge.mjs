#!/usr/bin/env node
/**
 * verify-a2a-bridge.mjs — dogfood verification for the a2a-bridge MCP
 * server. Drives the REAL server over stdio and proves:
 *   1. it lists its tools (a2a_discover, a2a_send, a2a_get_task);
 *   2. a2a_discover against a live A2A agent returns its card summary;
 *   3. a2a_send delegates a task and the artifact text comes back.
 *
 * Usage: node verify-a2a-bridge.mjs [baseUrl]
 * Default base: $A2A_PEER_URL or http://127.0.0.1:8001 (local viteMCP).
 */
import { spawn } from "node:child_process";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SERVER = join(dirname(fileURLToPath(import.meta.url)), "server.js");
const BASE = (process.argv[2] || process.env.A2A_PEER_URL || "http://127.0.0.1:8001").replace(/\/+$/, "");

function fail(msg) {
  console.log(`VERIFY FAIL: ${msg}`);
  process.exit(1);
}

const child = spawn("node", [SERVER], { stdio: ["pipe", "pipe", "pipe"], env: process.env });
let childStderr = "";
child.stderr.setEncoding("utf8");
child.stderr.on("data", (d) => { childStderr += d; });

const byId = new Map();
const expected = new Set([1, 2, 3]);
const rl = readline.createInterface({ input: child.stdout });
const done = new Promise((resolve) => {
  rl.on("line", (line) => {
    try {
      const msg = JSON.parse(line);
      if (msg && typeof msg.id === "number" && expected.has(msg.id)) {
        byId.set(msg.id, msg);
        expected.delete(msg.id);
        if (expected.size === 0) resolve();
      }
    } catch { /* non-JSON line, ignore */ }
  });
});

function send(payload) {
  child.stdin.write(JSON.stringify(payload) + "\n");
}

send({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} });
send({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "a2a_discover", arguments: { url: BASE } } });
send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "a2a_send", arguments: { url: BASE, text: "ping desde verify-a2a-bridge" } } });

const timeout = setTimeout(() => {
  child.kill("SIGKILL");
  fail(`timeout waiting for responses; stderr so far:\n${childStderr}`);
}, 30_000);

await done;
clearTimeout(timeout);
child.kill("SIGKILL");

function toolText(id) {
  const msg = byId.get(id);
  if (!msg) fail(`missing response id=${id}`);
  if (msg.error) fail(`response id=${id} is a protocol error: ${JSON.stringify(msg.error)}`);
  const text = msg.result?.content?.[0]?.text;
  if (typeof text !== "string") fail(`response id=${id} has no text content: ${JSON.stringify(msg.result)}`);
  return text;
}

const list = byId.get(1).result?.tools ?? [];
const names = list.map((t) => t.name);
for (const want of ["a2a_discover", "a2a_send", "a2a_get_task"]) {
  if (!names.includes(want)) fail(`tools/list missing ${want} (got: ${names.join(", ")})`);
}
console.log(`tools/list OK: ${names.join(", ")}`);

const discover = JSON.parse(toolText(2));
if (!discover.name) fail(`discover returned no agent name: ${toolText(2)}`);
console.log(`discover OK: ${discover.name} skills=${(discover.skills ?? []).join(",")}`);

const sent = JSON.parse(toolText(3));
if (!sent.taskId || sent.state !== "TASK_STATE_COMPLETED") {
  fail(`send did not complete a task: ${toolText(3)}`);
}
if (!String(sent.artifactText ?? "").includes("pong")) {
  fail(`send artifact does not contain pong: ${toolText(3)}`);
}
console.log(`send OK: task=${sent.taskId} artifact=${JSON.stringify(sent.artifactText)}`);
console.log("VERIFY PASS");
