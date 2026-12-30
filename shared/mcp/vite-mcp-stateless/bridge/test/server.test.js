import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, test } from "node:test";

import {
  authHeaders,
  defaultBaseUrl,
  defaultSelfUrl,
  imageSendAllowed,
  loadBridgeConfig,
  peerImageSupport,
  summariseInbox,
  summariseTask,
} from "../server.js";

const WAKE_TOKEN_KEY = "%HOSTNAME%_MCP_A2A_WAKE_TOKEN";
const ENV_KEYS = [
  "A2A_PEER_URL",
  "A2A_BRIDGE_CONFIG",
  "AGENTS_SECRETS_ENV_FILE",
  WAKE_TOKEN_KEY,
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
  test("parses peer_url and timeout_ms; ignores unknown keys (including auth_headers_env)", () => {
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
      timeout_ms: 45000,
    });
  });

  test("missing file yields {}", () => {
    assert.deepEqual(loadBridgeConfig("/nonexistent/a2a-bridge.toml"), {});
  });

  test("parses model and image-support booleans; ignores malformed booleans", () => {
    const cfg = tmpFile(
      "bridge.toml",
      [
        'model = "deepseek/deepseek-chat"',
        "supports_image_input = false",
        "peer_supports_image_input = true",
        "",
      ].join("\n"),
    );
    assert.deepEqual(loadBridgeConfig(cfg), {
      model: "deepseek/deepseek-chat",
      supports_image_input: false,
      peer_supports_image_input: true,
    });
    const bad = tmpFile("bridge.toml", "supports_image_input = maybe\n");
    assert.deepEqual(loadBridgeConfig(bad), {});
  });
});

describe("peerImageSupport / imageSendAllowed", () => {
  test("card capabilities win over metadata over TOML cache over unknown", () => {
    const cfg = { peer_supports_image_input: false };
    assert.equal(
      peerImageSupport({ capabilities: { supportsImageInput: true } }, cfg),
      true,
    );
    assert.equal(
      peerImageSupport({ metadata: { supportsImageInput: true } }, cfg),
      true,
    );
    assert.equal(peerImageSupport({}, cfg), false);
    assert.equal(peerImageSupport({}, {}), null);
    assert.equal(peerImageSupport(null, cfg), false);
  });

  test("only an explicit true allows sending an image part", () => {
    assert.equal(imageSendAllowed(true), true);
    assert.equal(imageSendAllowed(false), false);
    assert.equal(imageSendAllowed(null), false);
    assert.equal(imageSendAllowed(undefined), false);
  });
});

describe("authHeaders (derived from wake token)", () => {
  test("returns {} when token is missing or blank", () => {
    const secrets = tmpFile("secrets.env", "UNRELATED=1\n");
    process.env.AGENTS_SECRETS_ENV_FILE = secrets;
    assert.deepEqual(authHeaders(), {});
    process.env[WAKE_TOKEN_KEY] = "   ";
    assert.deepEqual(authHeaders(), {});
  });

  test("reads token from process env and derives the wake header", () => {
    process.env[WAKE_TOKEN_KEY] = "token-value";
    assert.deepEqual(authHeaders(), { "X-A2A-Wake-Token": "token-value" });
  });

  test("reads token from secrets.env when process env is unset", () => {
    const secrets = tmpFile("secrets.env", `${WAKE_TOKEN_KEY}=token-from-file\n`);
    process.env.AGENTS_SECRETS_ENV_FILE = secrets;
    assert.deepEqual(authHeaders(), { "X-A2A-Wake-Token": "token-from-file" });
  });

  test("process env wins over secrets.env", () => {
    const secrets = tmpFile("secrets.env", `${WAKE_TOKEN_KEY}=token-from-file\n`);
    process.env.AGENTS_SECRETS_ENV_FILE = secrets;
    process.env[WAKE_TOKEN_KEY] = "token-from-env";
    assert.deepEqual(authHeaders(), { "X-A2A-Wake-Token": "token-from-env" });
  });

  test("derives header name and value template from non-secret TOML config", () => {
    const secrets = tmpFile("secrets.env", `${WAKE_TOKEN_KEY}=token-from-file\n`);
    const cfg = tmpFile(
      "bridge.toml",
      [
        'auth_header_name = "Authorization"',
        'auth_header_value_template = "Bearer {token}"',
        "",
      ].join("\n"),
    );
    process.env.AGENTS_SECRETS_ENV_FILE = secrets;
    assert.deepEqual(authHeaders(cfg), { Authorization: "Bearer token-from-file" });
  });
});

describe("summariseInbox / defaultSelfUrl", () => {
  const feed = {
    activity: [
      { ts: "2026-12-27T03:05:33Z", kind: "a2a.task.completed", taskId: "t1", input: "ping LAN-X", reply: "pong: ping LAN-X" },
      { ts: "2026-12-27T03:35:17Z", kind: "a2a.wake.refused", taskId: "t2", reason: "invalid-or-missing-token" },
      { ts: "2026-12-27T03:36:00Z", kind: "mcp.tool.call", taskId: "ignored" },
      { ts: "2026-12-27T03:40:00Z", kind: "a2a.wake.spawned", taskId: "t3", origin: "peer-host", input: "hola" },
    ],
  };

  test("keeps only a2a.* events, newest last, honouring since/limit", () => {
    const all = summariseInbox(feed);
    assert.deepEqual(all.map((m) => m.taskId), ["t1", "t2", "t3"]);
    assert.equal(all[1].reason, "invalid-or-missing-token");
    assert.deepEqual(
      summariseInbox(feed, { since: "2026-12-27T03:10:00Z" }).map((m) => m.taskId),
      ["t2", "t3"],
    );
    assert.deepEqual(
      summariseInbox(feed, { limit: 1 }).map((m) => m.taskId),
      ["t3"],
    );
    assert.deepEqual(summariseInbox({}), []);
    assert.deepEqual(summariseInbox(null), []);
  });

  test("defaultSelfUrl precedence: env > TOML self_url > localhost fallback", () => {
    process.env.A2A_BRIDGE_CONFIG = "/nonexistent/a2a-bridge.toml";
    assert.equal(defaultSelfUrl(), "http://127.0.0.1:8001");
    const cfg = tmpFile("bridge.toml", 'self_url = "http://192.168.1.87:8001"\n');
    assert.deepEqual(loadBridgeConfig(cfg), { self_url: "http://192.168.1.87:8001" });
    assert.equal(defaultSelfUrl(cfg), "http://192.168.1.87:8001");
    process.env.A2A_SELF_URL = "http://10.0.0.5:8001/";
    assert.equal(defaultSelfUrl(cfg), "http://10.0.0.5:8001");
    delete process.env.A2A_SELF_URL;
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
