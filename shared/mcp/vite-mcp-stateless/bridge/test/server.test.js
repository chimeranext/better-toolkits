import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, test } from "node:test";

import {
  authHeaders,
  defaultBaseUrl,
  loadBridgeConfig,
  summariseTask,
} from "../server.js";

const ENV_KEYS = [
  "A2A_PEER_URL",
  "A2A_AUTH_HEADERS_JSON",
  "A2A_BRIDGE_CONFIG",
  "AGENTS_SECRETS_ENV_FILE",
  "TEST_PEER_HEADERS",
];
const tmps = [];

function tmpFile(name, body) {
  const dir = mkdtempSync(join(tmpdir(), "a2a-bridge-test-"));
  tmps.push(dir);
  const file = join(dir, name);
  writeFileSync(file, body);
  return file;
}

afterEach(() => {
  for (const key of ENV_KEYS) delete process.env[key];
  for (const dir of tmps.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("defaultBaseUrl", () => {
  test("falls back to local viteMCP and strips trailing slashes", () => {
    process.env.A2A_BRIDGE_CONFIG = "/nonexistent/a2a-bridge.toml";
    assert.equal(defaultBaseUrl(), "http://127.0.0.1:8001");
    process.env.A2A_PEER_URL = "http://192.168.1.215:8001///";
    assert.equal(defaultBaseUrl(), "http://192.168.1.215:8001");
  });

  test("env wins over TOML peer_url; TOML wins over the localhost fallback", () => {
    const cfg = tmpFile("bridge.toml", 'peer_url = "http://10.0.0.9:8001"\n');
    process.env.A2A_BRIDGE_CONFIG = cfg;
    assert.equal(defaultBaseUrl(), "http://10.0.0.9:8001");
    process.env.A2A_PEER_URL = "http://192.168.1.215:8001";
    assert.equal(defaultBaseUrl(), "http://192.168.1.215:8001");
  });
});

describe("loadBridgeConfig", () => {
  test("parses peer_url, auth_headers_env and timeout_ms; ignores unknown keys", () => {
    const cfg = tmpFile(
      "bridge.toml",
      [
        "# comment",
        'peer_url = "http://192.168.1.215:8001"',
        'auth_headers_env = "TEST_PEER_HEADERS"',
        "timeout_ms = 45000",
        'unknown_future_key = "ignored"',
        "",
      ].join("\n"),
    );
    assert.deepEqual(loadBridgeConfig(cfg), {
      peer_url: "http://192.168.1.215:8001",
      auth_headers_env: "TEST_PEER_HEADERS",
      timeout_ms: 45000,
    });
  });

  test("missing file yields {}", () => {
    assert.deepEqual(loadBridgeConfig("/nonexistent/a2a-bridge.toml"), {});
  });
});

describe("authHeaders from TOML env-name (secrets.env resolution)", () => {
  test("resolves the named env var from process env first, then secrets.env", () => {
    const secrets = tmpFile(
      "secrets.env",
      'export TEST_PEER_HEADERS={"Authorization":"Bearer from-file"}\n',
    );
    const cfg = tmpFile("bridge.toml", 'auth_headers_env = "TEST_PEER_HEADERS"\n');
    process.env.AGENTS_SECRETS_ENV_FILE = secrets;
    assert.deepEqual(authHeaders(cfg), { Authorization: "Bearer from-file" });
    process.env.TEST_PEER_HEADERS = '{"Authorization":"Bearer from-env"}';
    assert.deepEqual(authHeaders(cfg), { Authorization: "Bearer from-env" });
  });

  test("direct A2A_AUTH_HEADERS_JSON still wins over the TOML name", () => {
    const cfg = tmpFile("bridge.toml", 'auth_headers_env = "TEST_PEER_HEADERS"\n');
    process.env.TEST_PEER_HEADERS = '{"Authorization":"Bearer from-var"}';
    process.env.A2A_AUTH_HEADERS_JSON = '{"Authorization":"Bearer direct"}';
    assert.deepEqual(authHeaders(cfg), { Authorization: "Bearer direct" });
  });

  test("rejects a literal header value in auth_headers_env (name required)", () => {
    const cfg = tmpFile(
      "bridge.toml",
      'auth_headers_env = "Bearer xoxb-literal-not-a-name"\n',
    );
    assert.throws(() => authHeaders(cfg), /env var NAME/);
  });

  test("fails naming the missing env var when it resolves nowhere", () => {
    const secrets = tmpFile("secrets.env", "export UNRELATED=1\n");
    const cfg = tmpFile("bridge.toml", 'auth_headers_env = "TEST_PEER_HEADERS"\n');
    process.env.AGENTS_SECRETS_ENV_FILE = secrets;
    assert.throws(() => authHeaders(cfg), /TEST_PEER_HEADERS.*not set/);
  });
});

describe("authHeaders (generic injected strategy)", () => {
  test("is empty when unset or blank", () => {
    assert.deepEqual(authHeaders(), {});
    process.env.A2A_AUTH_HEADERS_JSON = "  ";
    assert.deepEqual(authHeaders(), {});
  });

  test("parses a JSON object of header name -> string value", () => {
    process.env.A2A_AUTH_HEADERS_JSON = JSON.stringify({
      Authorization: "Bearer token-value",
      "X-Api-Key": "key-value",
    });
    assert.deepEqual(authHeaders(), {
      Authorization: "Bearer token-value",
      "X-Api-Key": "key-value",
    });
  });

  test("rejects malformed JSON and non-string values instead of calling unauthenticated", () => {
    process.env.A2A_AUTH_HEADERS_JSON = "{nope";
    assert.throws(() => authHeaders(), /not valid JSON/);
    process.env.A2A_AUTH_HEADERS_JSON = JSON.stringify({ Authorization: 42 });
    assert.throws(() => authHeaders(), /must have a string value/);
    process.env.A2A_AUTH_HEADERS_JSON = JSON.stringify(["Authorization"]);
    assert.throws(() => authHeaders(), /JSON object/);
  });
});

describe("summariseTask", () => {
  test("extracts id, context, state and joined artifact text", () => {
    const summary = summariseTask({
      id: "task-1",
      contextId: "ctx-1",
      status: { state: "TASK_STATE_COMPLETED" },
      artifacts: [
        { parts: [{ text: "pong: hola" }, { text: "segunda parte" }] },
      ],
    });
    assert.deepEqual(summary, {
      taskId: "task-1",
      contextId: "ctx-1",
      state: "TASK_STATE_COMPLETED",
      artifactText: "pong: hola\nsegunda parte",
    });
  });

  test("tolerates missing fields", () => {
    assert.deepEqual(summariseTask({}), {
      taskId: null,
      contextId: null,
      state: null,
      artifactText: null,
    });
  });
});
