/** Ads credential resolution tests — run with: node --test test/ (no network, dummy tokens). */
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  resolveCredentials,
  loadAdsCredentials,
  adsWorkspaceNames,
  adsCredentialsFile,
  allSecretValues,
} from "../src/platform/credentials.ts";

const ENV_KEYS = [
  "MEDIA_BUYER_META_ACCESS_TOKEN",
  "MEDIA_BUYER_TIKTOK_ACCESS_TOKEN",
  "MEDIA_BUYER_LINKEDIN_ACCESS_TOKEN",
  "MEDIA_BUYER_GOOGLE_ACCESS_TOKEN",
  "MEDIA_BUYER_GOOGLE_DEVELOPER_TOKEN",
  "MEDIA_BUYER_SPOTIFY_ACCESS_TOKEN",
  "ADS_CREDENTIALS_FILE",
  "XDG_CONFIG_HOME",
];
const saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
const tomlFile = join(tmpdir(), "ads-creds-test.toml");
const xdgDir = join(tmpdir(), "ads-creds-test-xdg");

function writeToml(body) {
  writeFileSync(tomlFile, body);
}

beforeEach(() => {
  for (const k of ENV_KEYS) delete process.env[k];
  process.env.ADS_CREDENTIALS_FILE = tomlFile;
  process.env.XDG_CONFIG_HOME = xdgDir;
  rmSync(xdgDir, { recursive: true, force: true });
  mkdirSync(xdgDir, { recursive: true });
  writeToml('default = "personal"\n\npersonal_meta_access_token = "tok_personal_meta"\nvertivo_meta_access_token = "tok_vertivo_meta"\nvertivo_google_access_token = "tok_vertivo_g"\nvertivo_google_developer_token = "tok_vertivo_dev"\n');
});

afterEach(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  rmSync(tomlFile, { force: true });
  rmSync(xdgDir, { recursive: true, force: true });
});

describe("loadAdsCredentials / adsWorkspaceNames", () => {
  it("parses flat toml and lists sorted alias bases", () => {
    const creds = loadAdsCredentials();
    assert.equal(creds["vertivo_meta_access_token"], "tok_vertivo_meta");
    assert.deepEqual(adsWorkspaceNames(creds), ["personal", "vertivo"]);
    assert.ok(adsCredentialsFile().endsWith("ads/credentials.toml") === false); // overridden path in tests
  });
});

describe("resolveCredentials TOML layer", () => {
  it("explicit workspace wins over env", () => {
    process.env.MEDIA_BUYER_META_ACCESS_TOKEN = "tok_env";
    const r = resolveCredentials({ network: "meta", requiredFields: ["access_token"], workspace: "vertivo" });
    assert.equal(r.values.access_token, "tok_vertivo_meta");
    assert.equal(r.source, "toml");
  });
  it("per-call wins over explicit workspace", () => {
    const r = resolveCredentials({
      network: "meta",
      requiredFields: ["access_token"],
      workspace: "vertivo",
      perCall: { access_token: "tok_call" },
    });
    assert.equal(r.values.access_token, "tok_call");
    assert.equal(r.source, "call");
  });
  it("env wins over toml default; toml default when env absent", () => {
    process.env.MEDIA_BUYER_META_ACCESS_TOKEN = "tok_env";
    assert.equal(
      resolveCredentials({ network: "meta", requiredFields: ["access_token"] }).values.access_token,
      "tok_env",
    );
    delete process.env.MEDIA_BUYER_META_ACCESS_TOKEN;
    const r = resolveCredentials({ network: "meta", requiredFields: ["access_token"] });
    assert.equal(r.values.access_token, "tok_personal_meta");
    assert.equal(r.source, "toml");
  });
  it("google pair resolves together from one alias", () => {
    const r = resolveCredentials({
      network: "google",
      requiredFields: ["access_token", "developer_token"],
      workspace: "vertivo",
    });
    assert.equal(r.values.access_token, "tok_vertivo_g");
    assert.equal(r.values.developer_token, "tok_vertivo_dev");
  });
  it("unknown workspace lists names without values and carries missing fields", () => {
    let caught;
    try {
      resolveCredentials({ network: "meta", requiredFields: ["access_token"], workspace: "gamma" });
    } catch (e) {
      caught = e;
    }
    assert.ok(caught, "expected throw");
    assert.match(caught.message, /Unknown Ads workspace "gamma" for network meta \(available: personal, vertivo\)/);
    assert.ok(!caught.message.includes("tok_vertivo_meta"));
    assert.deepEqual(caught.missing, ["access_token"]);
    assert.equal(caught.source, "toml");
  });
  it("alias without fields for the network is unknown for that network", () => {
    let caught;
    try {
      resolveCredentials({ network: "google", requiredFields: ["access_token", "developer_token"], workspace: "personal" });
    } catch (e) {
      caught = e;
    }
    assert.ok(caught, "expected throw");
    assert.match(caught.message, /Ads workspace "personal" has no credentials for network google/);
  });
  it("legacy JSON config still resolves as lowest layer", () => {
    const cfgDir = join(xdgDir, "media-buyer-toolkit");
    mkdirSync(cfgDir, { recursive: true });
    writeFileSync(
      join(cfgDir, "credentials.json"),
      JSON.stringify({ tiktok: { access_token: "tok_json_tiktok" } }),
      { mode: 0o600 },
    );
    writeToml('default = "personal"\n');
    const r = resolveCredentials({ network: "tiktok", requiredFields: ["access_token"] });
    assert.equal(r.values.access_token, "tok_json_tiktok");
    assert.equal(r.source, "config");
  });
  it("allSecretValues includes TOML tokens for redaction", () => {
    assert.ok(allSecretValues().includes("tok_vertivo_meta"));
    assert.ok(allSecretValues().includes("tok_vertivo_dev"));
  });
  it("two workspaces resolve independently per network", () => {
    writeToml([
      'default = "alpha"',
      'alpha_meta_access_token = "tok_alpha_meta"',
      'alpha_google_access_token = "tok_alpha_g"',
      'alpha_google_developer_token = "tok_alpha_dev"',
      'alpha_spotify_access_token = "tok_alpha_sp"',
      'beta_meta_access_token = "tok_beta_meta"',
      'beta_google_access_token = "tok_beta_g"',
      'beta_google_developer_token = "tok_beta_dev"',
      'beta_spotify_access_token = "tok_beta_sp"',
      "",
    ].join("\n"));
    const meta = { network: "meta", requiredFields: ["access_token"] };
    assert.equal(resolveCredentials({ ...meta, workspace: "alpha" }).values.access_token, "tok_alpha_meta");
    assert.equal(resolveCredentials({ ...meta, workspace: "beta" }).values.access_token, "tok_beta_meta");
    const gA = resolveCredentials({ network: "google", requiredFields: ["access_token", "developer_token"], workspace: "alpha" });
    assert.equal(gA.values.developer_token, "tok_alpha_dev");
    const gB = resolveCredentials({ network: "google", requiredFields: ["access_token", "developer_token"], workspace: "beta" });
    assert.equal(gB.values.access_token, "tok_beta_g");
    assert.equal(gB.values.developer_token, "tok_beta_dev");
    assert.equal(
      resolveCredentials({ network: "spotify", requiredFields: ["access_token"], workspace: "beta" }).values.access_token,
      "tok_beta_sp",
    );
  });
  it("known alias without credentials for a network says so per network", () => {
    let caught;
    try {
      resolveCredentials({ network: "google", requiredFields: ["access_token", "developer_token"], workspace: "personal" });
    } catch (e) {
      caught = e;
    }
    assert.ok(caught, "expected throw");
    assert.match(caught.message, /Ads workspace "personal" has no credentials for network google \(available for google: vertivo\)/);
    assert.equal(caught.unknownWorkspace, true);
    assert.ok(!caught.message.includes("tok_personal_meta"));
  });
  it("youtube network resolves its own toml key when called directly", () => {
    writeToml('default = "vertivo"\nvertivo_youtube_access_token = "tok_vertivo_yt"\n');
    const r = resolveCredentials({ network: "youtube", requiredFields: ["access_token"], workspace: "vertivo" });
    assert.equal(r.values.access_token, "tok_vertivo_yt");
    assert.equal(r.source, "toml");
  });
});
