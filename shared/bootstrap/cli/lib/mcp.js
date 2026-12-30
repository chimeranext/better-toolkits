/** MCP phase: wire the canonical 7 MCP servers into opencode.json(c) (setup-opencode.md SSOT).
 *
 * Secrets are NEVER written in clear: slack clientSecret stays an {env:} ref
 * (user provides it via /secret-input → ~/.agents/secrets.env). Everything else is
 * secret-free and fully automatable (notion uses browser OAuth, no secret).
 */
import { existsSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { homedir } from "node:os";
import { resolveConfigDir } from "./paths.js";

/** Resolve a binary from PATH (#54): `setup` used to hardcode
 * `~/.local/node-v22/bin/npx`, which breaks every machine where node lives
 * elsewhere (`NotFound: ChildProcess.spawn (.../npx ...)` at MCP startup).
 * `pathEnv` is a test seam; production uses the real `PATH`.
 */
export function whichBin(name, fallback, pathEnv = process.env.PATH) {
  if (!pathEnv) return fallback;
  for (const dir of pathEnv.split(":")) {
    if (!dir) continue;
    const candidate = join(dir, name);
    try {
      if (existsSync(candidate)) return candidate;
    } catch {
      continue;
    }
  }
  return fallback;
}

/** Canonical set — mirrors the SSOT table in setup-opencode.md.
 * 12 MCPs: 7 workspace-scoped (multi-workspace, ViteMCP stateless) + 5 non-workspace.
 * SSOT lives in shared/mcp/*; ~/.config/opencode/opencode.json is a replica.
 */
export function canonicalServers(opts = {}) {
  const home = homedir();
  const nodeBin =
    opts.nodeBin || whichBin("npx", join(home, ".local", "node-v22", "bin", "npx"), opts.pathEnv);
  const nodeRuntime =
    opts.nodeRuntime || whichBin("node", join(home, ".local", "node-v22", "bin", "node"), opts.pathEnv);
  const mcpDest =
    opts.mcpDest || join(home, ".agents", "mcp");
  return {
    "ads-multi-workspace": {

      type: "local",
      pool: true,
      command: [nodeBin, "-y", "tsx", join(mcpDest, "social-media-ads-mcp", "src", "server.ts")],
    },

    // Non-workspace (versioned here as SSOT; external runtime where noted),
    // Headed Chrome E2E over shared CDP — replaces launch-own-Chrome chrome-devtools-mcp.
    "devtools-e2e-browser": {

      type: "local",
      pool: true,
      command: [nodeRuntime, join(mcpDest, "devtools-e2e-browser", "server.js")],
      environment: {
        BROWSER_CDP_URL: "{env:BROWSER_CDP_URL}",
        PATH: `${dirname(nodeRuntime)}:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`,
      },
    },
    "context7": {

      type: "remote",
      url: "https://mcp.context7.com/mcp",
    },
    "dart": {

      type: "local",
      pool: true,
      command: [join(home, "flutter", "bin", "dart"), "mcp-server", "--force-roots-fallback"],
    },
    "deepwiki": {

      type: "remote",
      url: "https://mcp.deepwiki.com/mcp",
    },
    "google-multi-workspace": {

      type: "local",
      pool: true,
      command: ["node", join(mcpDest, "google-workspace-apps", "server.js")],
    },
    "linear-multi-workspace": {

      type: "local",
      pool: true,
      command: ["node", join(mcpDest, "linear-multi-workspace", "server.js")],
      environment: { LINEAR_API_KEY: "{env:LINEAR_API_KEY}" },
    },
    "notion-multi-workspace": {

      type: "local",
      pool: true,
      command: ["node", join(mcpDest, "notion-multi-workspace", "server.js")],
      environment: { NOTION_API_KEY: "{env:NOTION_API_KEY}" },
    },
    "open-ontologies": {

      type: "local",
      pool: true,
      command: [join(home, ".local", "bin", "open-ontologies"), "serve"],
    },
    "posthog-multi-workspace": {

      type: "local",
      pool: true,
      command: ["node", join(mcpDest, "posthog-multi-workspace", "server.js")],
      environment: {
        POSTHOG_HOST: "{env:POSTHOG_HOST}",
        POSTHOG_PERSONAL_API_KEY: "{env:POSTHOG_PERSONAL_API_KEY}",
        POSTHOG_PROJECT_ID: "{env:POSTHOG_PROJECT_ID}",
      },
    },
    "slack-multi-workspace": {

      type: "local",
      pool: true,
      command: ["node", join(mcpDest, "slack-multi-workspace", "server.js")],
      environment: { SLACK_BOT_TOKEN: "{env:SLACK_BOT_TOKEN}" },
    },
    "stitch-multi-workspace": {

      type: "local",
      pool: true,
      command: ["node", join(mcpDest, "stitch-multi-workspace", "server.js")],
      environment: {
        STITCH_GCP_PROJECT: "{env:STITCH_GCP_PROJECT}",
        STITCH_PROJECT_ID: "{env:STITCH_PROJECT_ID}",
      },
    },
  };
}

export function planMcpStep(opts = {}) {
  const configDir = resolveConfigDir(opts);
  const target = configMergeTarget(configDir);
  const wanted = canonicalServers(opts);
  const current = readServers(target);
  const missing = [];
  const drifted = [];
  for (const [name, shape] of Object.entries(wanted)) {
    if (!(name in current)) missing.push(name);
    else if (JSON.stringify(current[name]) !== JSON.stringify(shape)) drifted.push(name);
  }
  if (!missing.length && !drifted.length) {
    return { kind: "skip", detail: `mcp servers up to date in ${target}` };
  }
  const parts = [];
  if (missing.length) parts.push(`add ${missing.join(", ")}`);
  if (drifted.length) parts.push(`update ${drifted.join(", ")}`);
  return {
    kind: "mcp",
    detail: `${parts.join("; ")} in ${target}`,
    target,
    wanted,
  };
}

function configMergeTarget(configDir) {
  for (const n of ["opencode.json", "opencode.jsonc"]) {
    if (existsSync(join(configDir, n))) return join(configDir, n);
  }
  return join(configDir, "opencode.json");
}

function readServers(target) {
  try {
    const doc = JSON.parse(readFileSync(target, "utf8"));
    return (doc.mcp && doc.mcp.servers) || {};
  } catch {
    return {};
  }
}

export function applyMcpStep(step) {
  let doc = {};
  try {
    doc = JSON.parse(readFileSync(step.target, "utf8"));
  } catch {
    doc = {};
  }
  if (!doc.$schema) doc.$schema = "https://opencode.ai/config.json";
  doc.mcp = doc.mcp || {};
  doc.mcp.servers = doc.mcp.servers || {};
  Object.assign(doc.mcp.servers, step.wanted);
  writeFileSync(step.target, `${JSON.stringify(doc, null, 2)}\n`);
  console.log(`  done: ${step.detail}`);
}

/** Shell sourcing for `{env:}` MCP secrets (issue #52).
 *
 * `slack.client_secret` stays an `{env:SLACK_MCP_CLIENT_SECRET}` ref, so the
 * secret must be exported in every shell — otherwise `opencode mcp auth slack`
 * can never complete and the MCP panel is stuck at Sign In. These helpers keep
 * one idempotent source line per *existing* rc file pointing at the 0600 env
 * file `~/.agents/secrets.env` that `setup-opencode-mcp-slack-multi-workspace.sh` (or
 * `/secret-input` → `/secret-use`) persists. Secret values are never read or
 * written here.
 */
export const SECRET_NAME = "SLACK_MCP_CLIENT_SECRET";
export const ENV_FILE_NAME = "secrets.env";

export function userEnvFile(home = homedir()) {
  return join(home, ".agents", ENV_FILE_NAME);
}

export function shellSourceLine(envFile) {
  return `[ -f "${envFile}" ] && source "${envFile}"`;
}

export function rcFiles(home = homedir()) {
  return [join(home, ".bashrc"), join(home, ".zshrc")];
}

/** True when an rc file sources `envFile` itself, not a lookalike path such
 *  as `mcp-secrets.env` (which contains the `secrets.env` basename). */
function rcSourcesEnvFile(content, envFile, line) {
  if (content.includes(line)) return true;
  const escaped = envFile.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[\\s"'])${escaped}(?=[\\s"']|$)`).test(content);
}

export function shellEnvStatus(opts = {}) {
  const home = opts.home || homedir();
  const envFile = opts.envFile || userEnvFile(home);
  const line = shellSourceLine(envFile);
  const existing = rcFiles(home).filter((f) => existsSync(f));
  const unsourced = existing.filter((f) => {
    try {
      return !rcSourcesEnvFile(readFileSync(f, "utf8"), envFile, line);
    } catch {
      return true;
    }
  });
  return {
    envFile,
    line,
    rcs: existing,
    unsourced,
    envFileExists: existsSync(envFile),
    secretSet: Boolean((opts.env || process.env)[SECRET_NAME]),
  };
}

export function planShellEnvStep(opts = {}, repoRoot = null) {
  const st = shellEnvStatus(opts);
  if (!st.unsourced.length) {
    return { kind: "skip", detail: `shell rc files already source ~/.agents/${ENV_FILE_NAME}` };
  }
  return {
    kind: "shell-env",
    detail: `source ~/.agents/${ENV_FILE_NAME} in ${st.unsourced.join(", ")}`,
    status: st,
    script: repoRoot ? join(repoRoot, "shared", "bootstrap", "scripts", "setup-opencode-mcp-slack-multi-workspace.sh") : null,
  };
}

export function applyShellEnvStep(step, opts = {}) {
  const st = step.status || shellEnvStatus(opts);
  const touched = [];
  for (const f of st.unsourced) {
    if (!existsSync(f)) continue; // never create rc files the user doesn't have
    appendFileSync(f, `\n# OpenCode MCP secrets (ver better-toolkits: opencode-mcp-config)\n${st.line}\n`);
    touched.push(f);
  }
  console.log(
    `  done: shell sourcing ensured (${touched.length ? touched.join(", ") : "already sourced"})`,
  );
  if (st.envFileExists && st.secretSet) return;
  // Secret still missing: prompt for the value when a human is present (GUI,
  // else terminal no-echo via the slack setup script). Non-interactive runs
  // (CI, pipes) only print the manual next steps — never block on stdin.
  const interactive = opts.interactive ?? process.stdin?.isTTY === true;
  const script = opts.slackScript || step.script;
  if (interactive && script && existsSync(script)) {
    execFileSync("bash", [script], { stdio: "inherit" });
    console.log(`  next: source ${st.envFile} && opencode mcp logout slack && opencode mcp auth slack`);
  } else {
    console.log("  next: persist the secret, then auth (browser OAuth is manual):");
    console.log("    bash shared/mcp/slack-multi-workspace/setup-opencode-mcp-slack-multi-workspace.sh");
    console.log(`    source ${st.envFile} && opencode mcp logout slack && opencode mcp auth slack`);
  }
  // The OAuth code exchange runs in the opencode SERVER process: a server
  // started before the secret existed sends an empty secret and Slack answers
  // `bad_client_secret` even with LEN=32 in every shell (#52). Restart first.
  console.log("  next: restart the server so it picks up the env, then auth:");
  console.log("    opencode service restart");
}
