import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const ENV_NAME_RE = /^[A-Z][A-Z0-9_]*$/;
// Secrets.env key: normal env names OR macro-template keys like
// %HOSTNAME%_MCP_LINEAR_%LINEAR_WORKSPACE01%_API_KEY (literal % in key).
const SECRET_FILE_KEY_RE = /^[A-Z0-9_%][A-Z0-9_%]*$/;

/** Default path for the multi-harness agent secret store. */
export function secretsEnvFile() {
  return (
    process.env.AGENTS_SECRETS_ENV_FILE ||
    join(homedir(), ".agents", "secrets.env")
  );
}

/** Resolve secrets env file: explicit env override -> TOML non-secret pointer -> default. */
export function resolveSecretsFileFromConfig(creds = {}, defaultFile = secretsEnvFile()) {
  const fromEnv = process.env.AGENTS_SECRETS_ENV_FILE;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();
  const fromToml = creds.secrets_env || creds.secrets_file;
  if (typeof fromToml === "string" && fromToml.trim()) {
    const v = fromToml.trim();
    if (v.startsWith("~/")) return join(homedir(), v.slice(2));
    return v;
  }
  return defaultFile;
}

/**
 * Parse a dotenv-style secrets file (`export NAME=value` / `NAME=value`).
 * Does not execute shell. Returns NAME -> value.
 * Accepts normal ENV names and macro-template keys (%...%).
 */
export function parseSecretsEnv(file = secretsEnvFile()) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const body = line.startsWith("export ") ? line.slice("export ".length).trim() : line;
    const eq = body.indexOf("=");
    if (eq <= 0) continue;
    const key = body.slice(0, eq).trim();
    if (!ENV_NAME_RE.test(key) && !SECRET_FILE_KEY_RE.test(key)) continue;
    let value = body.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (value.startsWith("{") || value.startsWith("[")) {
      throw new Error("Secret value must be bare; JSON values are rejected");
    }
    out[key] = value;
  }
  return out;
}

/**
 * Read a secret by normal env var NAME.
 * Order: process.env, then ~/.agents/secrets.env.
 * Returns trimmed value or undefined (never the name).
 */
export function readSecretFromEnv(name, { secretsFile = secretsEnvFile() } = {}) {
  if (!ENV_NAME_RE.test(name)) {
    throw new Error(`Invalid secret env var name: ${String(name)}`);
  }
  const direct = process.env[name];
  if (typeof direct === "string" && direct.trim() !== "") return direct.trim();
  const secrets = parseSecretsEnv(secretsFile);
  const fromFile = secrets[name];
  if (typeof fromFile === "string" && fromFile.trim() !== "") return fromFile.trim();
  return undefined;
}

/** Read a literal key from secrets.env (supports %MACRO% keys). Never logs value. */
export function readSecretFromFileKey(name, { secretsFile = secretsEnvFile() } = {}) {
  const secrets = parseSecretsEnv(secretsFile);
  const v = secrets[name];
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

/**
 * Resolve a workspace secret by slot mapping (SCS macro/slot convention).
 *
 * TOML (non-secret pointer/index, slot -> alias):
 *   secrets_env = "~/.agents/secrets.env"
 *   default = "habitanexus"
 *   LINEAR_WORKSPACE01 = "habitanexus"
 *
 * secrets.env (secrets only; macro key is literal, {SLOT} substituted):
 *   %HOSTNAME%_MCP_LINEAR_%LINEAR_WORKSPACE01%_API_KEY=<secret>
 *
 * Resolution:
 *   1. alias = explicit workspace OR defaultWorkspace (from TOML)
 *   2. slot = key in slotAliasMap where slotAliasMap[slot] == alias (slot -> alias)
 *   3. secretKey = keyTemplate.replace("{SLOT}", slot)
 *   4. read secret value from secrets.env[secretKey]
 */
export function resolveSlottedWorkspaceSecret({
  workspace,
  defaultWorkspace,
  slotPrefix,
  keyTemplate,
  slotAliasMap = {},
  secretsFile = secretsEnvFile(),
  context = "workspace",
}) {
  const alias = (workspace || defaultWorkspace || "").trim();
  if (!alias) {
    throw new Error(
      `${context}: no workspace alias (pass workspace param or set default in TOML)`,
    );
  }
  const slot = Object.keys(slotAliasMap).find((k) => {
    if (!k.startsWith(slotPrefix)) return false;
    const suffix = k.slice(slotPrefix.length);
    return /^[0-9]+$/.test(suffix) && String(slotAliasMap[k]).trim() === alias;
  });
  if (!slot) {
    const known = Object.keys(slotAliasMap)
      .filter((k) => k.startsWith(slotPrefix) && /^[0-9]+$/.test(k.slice(slotPrefix.length)))
      .map((k) => String(slotAliasMap[k]).trim())
      .filter(Boolean);
    throw new Error(
      `${context}: no ${slotPrefix}* slot maps to "${alias}" in TOML` +
        (known.length ? ` (available: ${known.join(", ")})` : ""),
    );
  }
  const secretKey = keyTemplate.replace("{SLOT}", slot);
  const secrets = parseSecretsEnv(secretsFile);
  const value = secrets[secretKey];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(
      `${context}: secret key ${secretKey} is not set in ${secretsFile}`,
    );
  }
  return value.trim();
}

/** Load flat TOML-like key="value" config (non-secret). */
export function loadFlatConfig(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Za-z0-9_-]+)\s*=\s*"?([^"\n]+)"?\s*$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}


/**
 * Assert a TOML secret-reference field is an env var NAME, not a literal secret.
 * Rejects values that are not uppercase env names and values that look like
 * known secret literals.
 */
export function assertEnvNameReference(value, context) {
  const v = String(value ?? "").trim();
  if (!v) {
    throw new Error(`${context} must reference an env var name (empty value)`);
  }
  if (!ENV_NAME_RE.test(v)) {
    throw new Error(
      `${context} must be an env var NAME (uppercase A-Z0-9_), not a literal secret`,
    );
  }
  const literalPrefixes = ["NTN_", "LIN_API_", "PHC_", "PHX_", "XOXB_", "XOXA_", "XAPP_"];
  if (literalPrefixes.some((p) => v.startsWith(p))) {
    throw new Error(`${context} looks like a literal secret value, not an env var name`);
  }
  return v;
}

/**
 * Resolve a TOML value that must be an env var name reference.
 * Returns the resolved secret value. Throws with a safe message (no secret value).
 */
export function resolveEnvNameReference(value, context, opts = {}) {
  const envName = assertEnvNameReference(value, context);
  const resolved = readSecretFromEnv(envName, opts);
  if (!resolved) {
    throw new Error(
      `${context} references ${envName}, but it is not set in process env or ${opts.secretsFile || secretsEnvFile()}`,
    );
  }
  return resolved;
}
