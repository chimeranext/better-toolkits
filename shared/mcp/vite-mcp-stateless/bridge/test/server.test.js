import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";

import { authHeaders, defaultBaseUrl, summariseTask } from "../server.js";

const ENV_KEYS = ["A2A_PEER_URL", "A2A_AUTH_HEADERS_JSON"];

afterEach(() => {
  for (const key of ENV_KEYS) delete process.env[key];
});

describe("defaultBaseUrl", () => {
  test("falls back to local viteMCP and strips trailing slashes", () => {
    assert.equal(defaultBaseUrl(), "http://127.0.0.1:8001");
    process.env.A2A_PEER_URL = "http://192.168.1.215:8001///";
    assert.equal(defaultBaseUrl(), "http://192.168.1.215:8001");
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
