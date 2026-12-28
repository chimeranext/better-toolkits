/** slack-multi-workspace tests — run with: node --test test/ (mocked fetch, no network, no real token) */
import { describe, it, beforeEach, afterEach } from "node:test";
import { writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { api, token, resolveSlackToken, loadSlackCredentials } from "../server.js";

describe("token", () => {
  it("returns SLACK_BOT_TOKEN when set", () => {
    process.env.SLACK_BOT_TOKEN = "xoxb-test";
    assert.equal(token(), "xoxb-test");
    delete process.env.SLACK_BOT_TOKEN;
  });

  it("throws clear error when no token is resolved (missing-env)", () => {
    delete process.env.SLACK_BOT_TOKEN;
    process.env.AGENTS_SECRETS_ENV_FILE = join(tmpdir(), "slack-secrets-nonexistent.env");
    process.env.SLACK_CREDENTIALS_FILE = join(tmpdir(), "slack-creds-nonexistent.toml");
    assert.throws(() => token(), /no workspace alias/);
    delete process.env.AGENTS_SECRETS_ENV_FILE;
    delete process.env.SLACK_CREDENTIALS_FILE;
  });
});

describe("api request build", () => {
  it("hits the Slack endpoint with method, Bearer auth header, JSON content-type, and JSON body", async () => {
    process.env.SLACK_BOT_TOKEN = "xoxb-test";
    let captured;
    const mockFetch = async (url, opts) => {
      captured = { url, opts };
      return { ok: true, json: async () => ({ ok: true, channels: [{ id: "C1", name: "general" }] }) };
    };

    const data = await api("POST", "/conversations.list", { types: "public_channel", limit: 100 }, mockFetch);

    assert.equal(captured.url, "https://slack.com/api/conversations.list");
    assert.equal(captured.opts.method, "POST");
    assert.equal(captured.opts.headers.Authorization, "Bearer xoxb-test");
    assert.equal(captured.opts.headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(captured.opts.body), { types: "public_channel", limit: 100 });
    assert.equal(data.ok, true);
    delete process.env.SLACK_BOT_TOKEN;
  });

  it("sends no body when params are empty", async () => {
    process.env.SLACK_BOT_TOKEN = "xoxb-test";
    let captured;
    const mockFetch = async (url, opts) => {
      captured = { url, opts };
      return { ok: true, json: async () => ({ ok: true, members: [] }) };
    };

    await api("POST", "/users.list", {}, mockFetch);
    assert.equal(captured.opts.body, undefined);
    delete process.env.SLACK_BOT_TOKEN;
  });
});

describe("api error handling", () => {
  it("throws UserError on Slack error envelope (ok:false)", async () => {
    process.env.SLACK_BOT_TOKEN = "xoxb-test";
    const mockFetch = async () => ({ ok: true, json: async () => ({ ok: false, error: "invalid_auth" }) });
    await assert.rejects(
      api("POST", "/chat.postMessage", { channel: "C1", text: "hi" }, mockFetch),
      /Slack API error on \/chat.postMessage: invalid_auth/,
    );
    delete process.env.SLACK_BOT_TOKEN;
  });

  it("throws on non-2xx HTTP with status", async () => {
    process.env.SLACK_BOT_TOKEN = "xoxb-test";
    const mockFetch = async () => ({ ok: false, status: 429, text: async () => "rate_limited" });
    await assert.rejects(api("POST", "/conversations.list", { types: "public_channel" }, mockFetch), /429/);
    delete process.env.SLACK_BOT_TOKEN;
  });
});

describe("resolveSlackToken — multi-workspace (SCS slot model)", () => {
  const credFile = join(tmpdir(), "slack-creds-test.toml");
  const secretsFile = join(tmpdir(), "slack-secrets-test.env");
  beforeEach(() => {
    delete process.env.SLACK_BOT_TOKEN;
    process.env.SLACK_CREDENTIALS_FILE = credFile;
    process.env.AGENTS_SECRETS_ENV_FILE = secretsFile;
    // TOML: non-secret pointer/index (slot -> alias).
    writeFileSync(
      credFile,
      [
        'secrets_env = "' + secretsFile.replace(String.fromCharCode(92), "/") + '"',
        'default = "beta"',
        'SLACK_WORKSPACE01 = "alpha"',
        'SLACK_WORKSPACE02 = "beta"',
      ].join("\n") + "\n",
    );
    // secrets.env: secrets only.
    writeFileSync(
      secretsFile,
      [
        "%HOSTNAME%_MCP_SLACK_%SLACK_WORKSPACE01%_BOT_TOKEN=secret-alpha",
        "%HOSTNAME%_MCP_SLACK_%SLACK_WORKSPACE02%_BOT_TOKEN=secret-beta",
      ].join("\n") + "\n",
    );
  });
  afterEach(() => {
    delete process.env.SLACK_CREDENTIALS_FILE;
    delete process.env.AGENTS_SECRETS_ENV_FILE;
    delete process.env.SLACK_BOT_TOKEN;
    rmSync(credFile, { force: true });
    rmSync(secretsFile, { force: true });
  });
  it("loads flat non-secret config and resolves default workspace via slot/macro", () => {
    const creds = loadSlackCredentials();
    assert.equal(creds.default, "beta");
    assert.equal(creds.SLACK_WORKSPACE01, "alpha");
    assert.equal(resolveSlackToken(), "secret-beta");
  });
  it("explicit workspace wins over env and default", () => {
    process.env.SLACK_BOT_TOKEN = "xoxb-env";
    assert.equal(token("alpha"), "secret-alpha");
  });
  it("env wins over toml default when no workspace is given", () => {
    process.env.SLACK_BOT_TOKEN = "xoxb-env";
    assert.equal(token(), "xoxb-env");
  });
  it("unknown workspace throws naming available workspaces (no secrets)", () => {
    assert.throws(() => resolveSlackToken("gamma"), /no SLACK_WORKSPACE\* slot maps to "gamma".*available: alpha, beta/);
  });
  it("does not read secrets from TOML (SCS: TOML is non-secret pointer only)", () => {
    writeFileSync(credFile, [
      'secrets_env = "' + secretsFile.replace(String.fromCharCode(92), "/") + '"',
      'default = "alpha"',
      'SLACK_WORKSPACE01 = "alpha"',
    ].join("\n") + "\n");
    assert.equal(resolveSlackToken("alpha"), "secret-alpha");
  });
  it("fails when slotted secret key is missing", () => {
    writeFileSync(secretsFile, "");
    assert.throws(() => resolveSlackToken("alpha"), /secret key .*SLACK_WORKSPACE01.* is not set/);
  });
});
