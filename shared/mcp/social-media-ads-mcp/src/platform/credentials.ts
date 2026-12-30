// Credential resolution (design D7): env/secrets.env → toolkit config file (mode 0600) → TOML alias (env-name ref) → per-call.
// Secret VALUES never leave this module into output/error paths; redaction is applied at the router.
// TOML files hold env var NAMES only (no literal secrets). Names resolve via process.env then ~/.agents/secrets.env.

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import type { Network } from "../types.js";

const ENV_NAME_RE = /^[A-Z][A-Z0-9_]*$/;

/** Default path for the multi-harness agent secret store. */
export function secretsEnvFile(): string {
  const override = process.env.AGENTS_SECRETS_ENV_FILE;
  return override && override.trim() !== "" ? override.trim() : path.join(os.homedir(), ".agents", "secrets.env");
}

/** Parse dotenv-style secrets file without executing shell. */
export function parseSecretsEnv(file: string = secretsEnvFile()): Record<string, string> {
  if (!fs.existsSync(file)) return {};
  const out: Record<string, string> = {};
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const body = line.startsWith("export ") ? line.slice("export ".length).trim() : line;
    const eq = body.indexOf("=");
    if (eq <= 0) continue;
    const key = body.slice(0, eq).trim();
    if (!ENV_NAME_RE.test(key)) continue;
    let value = body.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

function readSecretFromEnv(name: string): string | undefined {
  if (!ENV_NAME_RE.test(name)) {
    throw new Error(`Invalid secret env var name: ${String(name)}`);
  }
  const direct = process.env[name];
  if (typeof direct === "string" && direct.trim() !== "") return direct.trim();
  const fromFile = parseSecretsEnv()[name];
  if (typeof fromFile === "string" && fromFile.trim() !== "") return fromFile.trim();
  return undefined;
}

function assertEnvNameReference(value: string, context: string): string {
  const v = String(value ?? "").trim();
  if (!v) throw new Error(`${context} must reference an env var name (empty value)`);
  if (!ENV_NAME_RE.test(v)) {
    throw new Error(`${context} must be an env var NAME (uppercase A-Z0-9_), not a literal secret`);
  }
  return v;
}

export type CredentialSource = "env" | "config" | "toml" | "call";

export interface ResolvedCredentials {
  source: CredentialSource;
  /** secret values keyed by field name (e.g. access_token, developer_token, bc_id). */
  values: Record<string, string>;
}

const NETWORK_ENV: Record<Network, Record<string, string>> = {
  meta: { access_token: "MEDIA_BUYER_META_ACCESS_TOKEN" },
  tiktok: { access_token: "MEDIA_BUYER_TIKTOK_ACCESS_TOKEN" },
  linkedin: { access_token: "MEDIA_BUYER_LINKEDIN_ACCESS_TOKEN" },
  google: {
    access_token: "MEDIA_BUYER_GOOGLE_ACCESS_TOKEN",
    developer_token: "MEDIA_BUYER_GOOGLE_DEVELOPER_TOKEN",
  },
  youtube: {}, // resolves through the google adapter (same credential set)
  spotify: { access_token: "MEDIA_BUYER_SPOTIFY_ACCESS_TOKEN" },
};

export interface CredentialRequest {
  network: Network;
  requiredFields: string[]; // field names the adapter needs (subset of values keys)
  perCall?: Record<string, string>; // caller-managed secrets
  workspace?: string; // alias into ~/.config/ads/credentials.toml
}

/**
 * Multi-workspace credentials: ~/.config/ads/credentials.toml holds one
 * credential set per workspace alias plus a `default` alias. Flat keys
 * `<alias>_<network>_<field>` (e.g. `vertivo_meta_access_token`,
 * `vertivo_google_developer_token`). Override the path with
 * ADS_CREDENTIALS_FILE (used by tests). Same shape as the Linear, Slack,
 * Notion, PostHog, and Stitch TOML resolvers.
 */
export function adsCredentialsFile(): string {
  const override = process.env.ADS_CREDENTIALS_FILE;
  return override && override.trim() !== "" ? override.trim() : path.join(configDir(), "ads", "credentials.toml");
}

export function loadAdsCredentials(file: string = adsCredentialsFile()): Record<string, string> {
  if (!fs.existsSync(file)) return {};
  const out: Record<string, string> = {};
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Za-z0-9_-]+)\s*=\s*"?([^"\n]+)"?\s*$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

const ALL_NETWORKS: Network[] = ["meta", "tiktok", "linkedin", "google", "youtube", "spotify"];

/** Workspace alias bases discoverable from `<alias>_<network>_access_token` keys. */
export function adsWorkspaceNames(creds: Record<string, string>): string[] {
  const names = new Set<string>();
  for (const k of Object.keys(creds)) {
    for (const n of ALL_NETWORKS) {
      const suffix = `_${n}_access_token`;
      if (k.endsWith(suffix)) names.add(k.slice(0, -suffix.length));
    }
  }
  return [...names].sort();
}

/** Alias bases that define at least one credential field for one network. */
export function adsWorkspaceNamesForNetwork(
  creds: Record<string, string>,
  network: Network,
): string[] {
  const names = new Set<string>();
  for (const k of Object.keys(creds)) {
    for (const field of ["access_token", "developer_token"]) {
      const suffix = `_${network}_${field}`;
      if (k.endsWith(suffix)) names.add(k.slice(0, -suffix.length));
    }
  }
  return [...names].sort();
}

function tomlHitsFor(
  creds: Record<string, string>,
  alias: string,
  network: Network,
  fields: string[],
): Record<string, string> {
  const hits: Record<string, string> = {};
  for (const field of fields) {
    const raw = creds[`${alias}_${network}_${field}`];
    if (typeof raw !== "string" || raw.trim() === "") continue;
    const envName = assertEnvNameReference(raw, `Ads credential ${alias}_${network}_${field}`);
    const resolved = readSecretFromEnv(envName);
    if (typeof resolved === "string" && resolved !== "") {
      hits[field] = resolved;
    } else {
      throw new Error(
        `Ads credential ${alias}_${network}_${field} references ${envName}, but it is not set in process env or ${secretsEnvFile()}`,
      );
    }
  }
  return hits;
}

function configDir(): string {
  const xdg = process.env.XDG_CONFIG_HOME;
  return xdg && xdg.trim() !== "" ? xdg : path.join(os.homedir(), ".config");
}

export function configFilePath(): string {
  return path.join(configDir(), "media-buyer-toolkit", "credentials.json");
}

function readConfig(): Record<string, unknown> {
  const p = configFilePath();
  if (!fs.existsSync(p)) return {};
  try {
    {
      const st = fs.statSync(p);
      if ((st.mode & 0o777) !== 0o600) {
        throw new Error("credentials.json mode must be 0600");
      }
    }
    return JSON.parse(fs.readFileSync(p, "utf8")) as Record<string, unknown>;
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("credentials.json")) throw e;
    throw new Error("credentials.json is not readable by the toolkit config loader");
  }
}

/**
 * Resolves credentials in the fixed order. Throws not_configured naming the SOURCE
 * and missing field names — never values.
 */
export function resolveCredentials(req: CredentialRequest): ResolvedCredentials {
  // 1. environment variables (process.env first, then ~/.agents/secrets.env)
  const envSpec = NETWORK_ENV[req.network];
  const envHits: Record<string, string> = {};
  for (const [field, envName] of Object.entries(envSpec)) {
    const v = readSecretFromEnv(envName);
    if (v !== undefined && v !== "") envHits[field] = v;
  }

  // 2. toolkit config file (mode 0600)
  let cfgHits: Record<string, string> = {};
  try {
    const cfg = readConfig();
    const netCfg = (cfg[req.network] ?? {}) as Record<string, unknown>;
    for (const field of Object.keys(envSpec)) {
      const v = netCfg[field];
      if (typeof v === "string" && v !== "") cfgHits[field] = v;
    }
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("credentials.json")) throw e;
    // no config file → fall through
  }

  // 3. TOML workspace credentials (~/.config/ads/credentials.toml)
  const toml = loadAdsCredentials();
  const wantedFields = [...new Set([...Object.keys(envSpec), ...req.requiredFields])];
  let explicitHits: Record<string, string> = {};
  if (req.workspace) {
    explicitHits = tomlHitsFor(toml, req.workspace, req.network, wantedFields);
    if (Object.keys(explicitHits).length === 0) {
      const netNames = adsWorkspaceNamesForNetwork(toml, req.network);
      const knownAnywhere = adsWorkspaceNames(toml).includes(req.workspace);
      const message = knownAnywhere
        ? `Ads workspace "${req.workspace}" has no credentials for network ${req.network} (available for ${req.network}: ${netNames.join(", ") || "none"})`
        : `Unknown Ads workspace "${req.workspace}" for network ${req.network} (available: ${adsWorkspaceNames(toml).join(", ") || "none"})`;
      const e = new Error(message) as Error & {
        missing: string[];
        source: CredentialSource;
        unknownWorkspace: boolean;
      };
      (e as { missing: string[] }).missing = [...req.requiredFields];
      (e as { source: CredentialSource }).source = "toml";
      (e as { unknownWorkspace: boolean }).unknownWorkspace = true;
      throw e;
    }
  }
  const defaultAlias = typeof toml.default === "string" && toml.default !== "" ? toml.default : undefined;
  const tomlDefaultHits =
    !req.workspace && defaultAlias ? tomlHitsFor(toml, defaultAlias, req.network, wantedFields) : {};

  // 4. per-call argument
  const callHits: Record<string, string> = {};
  for (const [field, v] of Object.entries(req.perCall ?? {})) {
    if (typeof v === "string" && v !== "") callHits[field] = v;
  }

  // Precedence (low -> high): legacy JSON config < TOML default < env <
  // explicit TOML workspace < per-call. Per-call and env keep their
  // historical positions relative to the JSON layer.
  const merged: Record<string, string> = {
    ...cfgHits,
    ...tomlDefaultHits,
    ...envHits,
    ...explicitHits,
    ...callHits,
  };
  const missing = req.requiredFields.filter((f) => merged[f] === undefined);
  if (missing.length > 0) {
    // report the highest-priority layer that supplied anything, if any
    const layers: Array<{ source: CredentialSource; hits: Record<string, string> }> = [
      { source: "call", hits: callHits },
      { source: "toml", hits: explicitHits },
      { source: "env", hits: envHits },
      { source: "toml", hits: tomlDefaultHits },
      { source: "config", hits: cfgHits },
    ];
    const src = layers.find((l) => Object.keys(l.hits).length > 0)?.source ?? "env";
    const e = new Error(
      `missing credential field(s): ${missing.join(", ")}. Configure via env, ${adsCredentialsFile()} (workspace/default), ${configFilePath()} (mode 0600), or the per-call credentials argument.`,
    ) as Error & { missing: string[]; source: CredentialSource };
    (e as { missing: string[] }).missing = missing;
    (e as { source: CredentialSource }).source = src;
    throw e;
  }

  // source = the highest-priority layer that supplied any required field
  const suppliedBy: CredentialSource[] = [];
  if (req.requiredFields.some((f) => callHits[f] !== undefined)) suppliedBy.push("call");
  if (req.requiredFields.some((f) => explicitHits[f] !== undefined)) suppliedBy.push("toml");
  if (req.requiredFields.some((f) => envHits[f] !== undefined)) suppliedBy.push("env");
  if (req.requiredFields.some((f) => tomlDefaultHits[f] !== undefined)) suppliedBy.push("toml");
  if (req.requiredFields.some((f) => cfgHits[f] !== undefined)) suppliedBy.push("config");
  const source: CredentialSource = suppliedBy.includes("call")
    ? "call"
    : suppliedBy.includes("toml")
      ? "toml"
      : suppliedBy.includes("env")
        ? "env"
        : "config";

  return { source, values: merged };
}

/** Collect every secret value currently resolvable — used ONLY for redaction. */
export function allSecretValues(): string[] {
  const out: string[] = [];
  for (const spec of Object.values(NETWORK_ENV)) {
    for (const envName of Object.values(spec)) {
      const v = readSecretFromEnv(envName);
      if (v) out.push(v);
    }
  }
  try {
    const cfg = readConfig() as Record<string, Record<string, unknown>>;
    for (const rec of Object.values(cfg)) {
      for (const v of Object.values(rec)) {
        if (typeof v === "string" && v.length > 8) out.push(v);
      }
    }
  } catch {
    // config file absent or unreadable — nothing to redact from it
  }
  try {
    for (const [k, v] of Object.entries(loadAdsCredentials())) {
      if ((k.endsWith("_access_token") || k.endsWith("_developer_token")) && typeof v === "string") {
        // TOML stores env var NAMES (not secrets). Resolve for redaction.
        if (ENV_NAME_RE.test(v.trim())) {
          const resolved = readSecretFromEnv(v.trim());
          if (resolved && resolved.length > 8) out.push(resolved);
        }
      }
    }
  } catch {
    // TOML file absent or unreadable — nothing to redact from it
  }
  return out;
}
