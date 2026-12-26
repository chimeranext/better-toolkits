import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const ENV_NAME_RE = /^[A-Z][A-Z0-9_]*$/;

/** Default path for the multi-harness agent secret store. */
export function secretsEnvFile() {
  return (
    process.env.AGENTS_SECRETS_ENV_FILE ||
    join(homedir(), ".agents", "secrets.env")
  );
}

/**
 * Parse a dotenv-style secrets file (`export NAME=value` / `NAME=value`).
 * Does not execute shell. Returns a plain object of NAME -> value.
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
    if (!ENV_NAME_RE.test(key)) continue;
    let value = body.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

/**
 * Resolve a secret by env var NAME.
 * Order: process.env, then ~/.agents/secrets.env.
 * Returns the trimmed value or undefined (never the name).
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
  // Defense-in-depth: reject values that are clearly secret literals, not env names.
  // (Uppercase ENV_NAME_RE already rejects typical lowercase/mixed tokens.)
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
