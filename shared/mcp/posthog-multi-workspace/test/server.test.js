import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { host, requireKey, posthogApi, runQuery, resolvePosthogConfig, loadPosthogCredentials } from "../server.js";

const credFile = join(tmpdir(), "posthog-creds-test.toml");
const secretsFile = join(tmpdir(), "posthog-secrets-test.env");
function setupCreds() {
  delete process.env.POSTHOG_PERSONAL_API_KEY;
  delete process.env.POSTHOG_HOST;
  delete process.env.POSTHOG_PROJECT_ID;
  process.env.POSTHOG_CREDENTIALS_FILE = credFile;
  process.env.AGENTS_SECRETS_ENV_FILE = secretsFile;
  // TOML: non-secret pointer/index (slot -> alias) + non-secret host/project.
  writeFileSync(
    credFile,
    [
      'secrets_env = "' + secretsFile.replace(String.fromCharCode(92), "/") + '"',
      'default = "beta"',
      'POSTHOG_WORKSPACE01 = "alpha"',
      'POSTHOG_WORKSPACE02 = "beta"',
      'alpha_host = "http://alpha.example:9000/"',
      'alpha_project_id = "99"',
    ].join("\n") + "\n",
  );
  // secrets.env: secrets only.
  writeFileSync(
    secretsFile,
    [
      "%HOSTNAME%_MCP_POSTHOG_%POSTHOG_WORKSPACE01%_API_KEY=secret-alpha",
      "%HOSTNAME%_MCP_POSTHOG_%POSTHOG_WORKSPACE02%_API_KEY=secret-beta",
    ].join("\n") + "\n",
  );
}
function teardownCreds() {
  delete process.env.POSTHOG_CREDENTIALS_FILE;
  delete process.env.AGENTS_SECRETS_ENV_FILE;
  delete process.env.POSTHOG_PERSONAL_API_KEY;
  delete process.env.POSTHOG_HOST;
  delete process.env.POSTHOG_PROJECT_ID;
  rmSync(credFile, { force: true });
  rmSync(secretsFile, { force: true });
}

test("host() defaults to localhost:8000 when POSTHOG_HOST is unset", () => {
  delete process.env.POSTHOG_HOST;
  assert.equal(host(), "http://localhost:8000");
});

test("host() uses POSTHOG_HOST and strips trailing slash", () => {
  process.env.POSTHOG_HOST = "http://localhost:9000/";
  assert.equal(host(), "http://localhost:9000");
});

test("requireKey() throws a clear error when key is missing", () => {
  delete process.env.POSTHOG_PERSONAL_API_KEY;
  process.env.POSTHOG_CREDENTIALS_FILE = join(tmpdir(), "posthog-creds-absent.toml");
  process.env.AGENTS_SECRETS_ENV_FILE = join(tmpdir(), "posthog-secrets-absent.env");
  assert.throws(() => requireKey(), /no workspace alias/);
  delete process.env.POSTHOG_CREDENTIALS_FILE;
  delete process.env.AGENTS_SECRETS_ENV_FILE;
});

test("requireKey() returns the trimmed key when set", () => {
  process.env.POSTHOG_PERSONAL_API_KEY = "  phc_secret  ";
  assert.equal(requireKey(), "phc_secret");
});

test("posthogApi() targets POSTHOG_HOST (never mcp.posthog.com) with Bearer auth", async () => {
  process.env.POSTHOG_HOST = "http://localhost:8000";
  process.env.POSTHOG_PERSONAL_API_KEY = "phc_secret";
  process.env.POSTHOG_PROJECT_ID = "2";

  let calledUrl;
  const fakeFetch = async (url, opts) => {
    calledUrl = url;
    assert.match(opts.headers.Authorization, /^Bearer phc_secret$/);
    assert.match(url, /^http:\/\/localhost:8000\/api\/projects\/2\//);
    assert.ok(!url.includes("mcp.posthog.com"), "must never route to the cloud MCP");
    return { ok: true, json: async () => ({ result: "ok" }) };
  };

  const out = await posthogApi("/query/", { method: "POST", body: { kind: "TrendsQuery" }, fetchFn: fakeFetch });
  assert.equal(out.result, "ok");
  assert.ok(calledUrl);
});

test("posthogApi() surfaces a non-OK response with the status and path", async () => {
  process.env.POSTHOG_HOST = "http://localhost:8000";
  process.env.POSTHOG_PERSONAL_API_KEY = "phc_secret";
  const fakeFetch = async () => ({ ok: false, status: 401, text: async () => "unauthorized" });
  await assert.rejects(
    () => posthogApi("/query/", { method: "POST", body: {}, fetchFn: fakeFetch }),
    /PostHog API 401 on \/query\//
  );
});

test("posthogApi() rejects when the key is missing even at call time", async () => {
  delete process.env.POSTHOG_PERSONAL_API_KEY;
  process.env.POSTHOG_HOST = "http://localhost:8000";
  process.env.POSTHOG_CREDENTIALS_FILE = join(tmpdir(), "posthog-creds-absent.toml");
  process.env.AGENTS_SECRETS_ENV_FILE = join(tmpdir(), "posthog-secrets-absent.env");
  await assert.rejects(() => posthogApi("/query/"), /no workspace alias/);
  delete process.env.POSTHOG_CREDENTIALS_FILE;
  delete process.env.AGENTS_SECRETS_ENV_FILE;
});

test("runQuery() posts the query inside the { query } envelope", async () => {
  process.env.POSTHOG_HOST = "http://localhost:8000";
  process.env.POSTHOG_PERSONAL_API_KEY = "phc_secret";
  let seenBody;
  const fakeFetch = async (url, opts) => {
    seenBody = JSON.parse(opts.body);
    return { ok: true, json: async () => ({ result: 42 }) };
  };
  const out = await runQuery({ kind: "TrendsQuery", series: [] }, { fetchFn: fakeFetch });
  assert.equal(out.result, 42);
  assert.deepEqual(seenBody, { query: { kind: "TrendsQuery", series: [] } });
});

test("resolvePosthogConfig: explicit workspace wins over env and default", () => {
  setupCreds();
  try {
    process.env.POSTHOG_PERSONAL_API_KEY = "phc_env";
    process.env.POSTHOG_HOST = "http://env.example:8000";
    process.env.POSTHOG_PROJECT_ID = "7";
    assert.deepEqual(resolvePosthogConfig("alpha"), {
      key: "secret-alpha",
      host: "http://alpha.example:9000",
      projectId: "99",
    });
    assert.equal(loadPosthogCredentials().default, "beta");
  } finally { teardownCreds(); }
});

test("resolvePosthogConfig: env wins over toml default; toml default when env absent", () => {
  setupCreds();
  try {
    process.env.POSTHOG_PERSONAL_API_KEY = "phc_env";
    assert.equal(resolvePosthogConfig().key, "phc_env");
    delete process.env.POSTHOG_PERSONAL_API_KEY;
    assert.equal(resolvePosthogConfig().key, "secret-beta");
  } finally { teardownCreds(); }
});

test("resolvePosthogConfig: unknown workspace lists names without values", () => {
  setupCreds();
  try {
    assert.throws(() => resolvePosthogConfig("gamma"), (e) => {
      assert.match(e.message, /no POSTHOG_WORKSPACE\* slot maps to "gamma"/);
      assert.match(e.message, /available: alpha, beta/);
      assert.ok(!e.message.includes("secret-alpha"));
      return true;
    });
  } finally { teardownCreds(); }
});

test("posthogApi with workspace targets alias host/project with alias key", async () => {
  setupCreds();
  try {
    let calledUrl;
    let seenAuth;
    const fakeFetch = async (url, opts) => {
      calledUrl = url;
      seenAuth = opts.headers.Authorization;
      return { ok: true, json: async () => ({ result: "ok" }) };
    };
    await posthogApi("/query/", { method: "POST", body: {}, fetchFn: fakeFetch, workspace: "alpha" });
    assert.match(calledUrl, /^http:\/\/alpha\.example:9000\/api\/projects\/99\//);
    assert.equal(seenAuth, "Bearer secret-alpha");
  } finally { teardownCreds(); }
});

test("resolvePosthogConfig does not read secrets from TOML (SCS)", () => {
  setupCreds();
  try {
    // TOML is slot->alias pointer only; no secret value.
    const cfg = resolvePosthogConfig("alpha");
    assert.equal(cfg.key, "secret-alpha");
  } finally { teardownCreds(); }
});

test("resolvePosthogConfig fails when slotted secret key is missing", () => {
  setupCreds();
  try {
    writeFileSync(secretsFile, "");
    assert.throws(() => resolvePosthogConfig("alpha"), /secret key .*POSTHOG_WORKSPACE01.* is not set/);
  } finally { teardownCreds(); }
});

