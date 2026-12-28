/** slack-multi-workspace tests — run with: node --test test/ (mocked fetch, no network, no real token) */
import { describe, it, beforeEach, afterEach } from "node:test";
import { writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { api, token, resolveSlackToken, loadSlackTokens } from "../server.js";

describe("token", () => {
  it("returns SLACK_BOT_TOKEN when set", () => {
    process.env.SLACK_BOT_TOKEN = "xoxb-test";
    assert.equal(token(), "xoxb-test");
    delete process.env.SLACK_BOT_TOKEN;
  });

  it("throws UserError when SLACK_BOT_TOKEN is missing (missing-env)", () => {
    delete process.env.SLACK_BOT_TOKEN;
    process.env.AGENTS_SECRETS_ENV_FILE = join(tmpdir(), "slack-secrets-nonexistent.env");
    process.env.SLACK_TOKENS_FILE = join(tmpdir(), "slack-tokens-nonexistent.toml");
    assert.throws(() => token(), /SLACK_BOT_TOKEN is not set/);
    delete process.env.AGENTS_SECRETS_ENV_FILE;
    delete process.env.SLACK_TOKENS_FILE;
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

describe("resolveSlackToken — multi-workspace (tokens.toml)", () => {
  const tokFile = join(tmpdir(), "slack-tokens-test.toml");
  const secretsFile = join(tmpdir(), "slack-secrets-test.env");
  beforeEach(() => {
    delete process.env.SLACK_BOT_TOKEN;
    delete process.env.SLACK_ALPHA_TOKEN;
    delete process.env.SLACK_BETA_TOKEN;
    process.env.SLACK_TOKENS_FILE = tokFile;
    process.env.AGENTS_SECRETS_ENV_FILE = secretsFile;
    // TOML holds env var NAMES only (no literal secrets).
    writeFileSync(tokFile, 'default = "beta"\n\nalpha = "SLACK_ALPHA_TOKEN"\nbeta = "SLACK_BETA_TOKEN"\n');
    writeFileSync(secretsFile, "export SLACK_ALPHA_TOKEN=secret-alpha\nexport SLACK_BETA_TOKEN=secret-beta\n");
  });
  afterEach(() => {
    delete process.env.SLACK_TOKENS_FILE;
    delete process.env.AGENTS_SECRETS_ENV_FILE;
    delete process.env.SLACK_BOT_TOKEN;
    delete process.env.SLACK_ALPHA_TOKEN;
    delete process.env.SLACK_BETA_TOKEN;
    rmSync(tokFile, { force: true });
    rmSync(secretsFile, { force: true });
  });
  it("loads flat tokens and picks the default workspace via env-name ref", () => {
    assert.deepEqual(loadSlackTokens(), { default: "beta", alpha: "SLACK_ALPHA_TOKEN", beta: "SLACK_BETA_TOKEN" });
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
    assert.throws(() => resolveSlackToken("gamma"), /Unknown Slack workspace "gamma" \(available: alpha, beta\)/);
  });
  it("rejects literal secret values in TOML", () => {
    writeFileSync(tokFile, 'default = "alpha"\nalpha = "xoxb-literal-secret"\n');
    assert.throws(() => resolveSlackToken("alpha"), /env var NAME.*not a literal secret/);
  });
  it("fails when referenced env var is missing", () => {
    rmSync(secretsFile, { force: true });
    delete process.env.SLACK_ALPHA_TOKEN;
    assert.throws(() => resolveSlackToken("alpha"), /SLACK_ALPHA_TOKEN.*not set/);
  });
});
