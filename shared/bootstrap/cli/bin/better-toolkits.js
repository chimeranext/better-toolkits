#!/usr/bin/env node
/**
 * @chimeranext/better-toolkits — harness bootstrap CLI (Phase B).
 *
 * OpenCode/headless: `curl -fsSL https://toolkits.chimeranext.dev/install-<harness>.sh | bash  # <harness> = opencode | claude | cursor`
 * Protocol SSOT: shared/bootstrap/references/toolkits-initial-setup/protocol.md
 *
 * Default flow: detect → audit → propose → wait for TTY confirm → install → verify.
 * Replaces deprecated: npx @chimeranext/make-no-mistakes install
 */
import { audit, printAudit } from "../lib/audit.js";
import { planInstall, applyInstall } from "../lib/install.js";
import { verify, printVerify } from "../lib/verify.js";
import { confirm } from "../lib/hitl.js";
import { planSelfUpdate, applySelfUpdate, withUpdateLock } from "../lib/self-update.js";
import { planAutoUpdateToggle, applyAutoUpdateToggle, AUTO_UPDATE_ACTIONS } from "../lib/auto-update.js";
import { resolveConfigDir, resolveRepoRoot } from "../lib/paths.js";
import { join } from "node:path";
import { applyAgentSkillsInstall, planAgentSkillsInstall } from "../lib/agent-skills.js";

const PROTOCOL = "shared/bootstrap/references/toolkits-initial-setup/protocol.md";

export function parseArgs(argv) {
  const opts = {
    cmd: "help",
    phases: [],
    project: false,
    dryRun: false,
    alsoNpm: false,
    yes: false,
    slackClientId: null,
    configDir: null,
    expertMode: false,
    noAutoUpdate: false,
    noPull: false,
    quiet: false,
    harness: null,
    clone: null,
    autoUpdateAction: null,
    toolkits: [],
    agent: null,
    skills: false,
    all: false,
  };
  const rest = [...argv];
  if (rest.length && !rest[0].startsWith("-")) opts.cmd = rest.shift();
  if (opts.cmd === "auto-update" && rest.length && !rest[0].startsWith("-")) {
    opts.autoUpdateAction = rest.shift();
  }
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === "audit" || a === "install" || a === "verify") opts.phases.push(a);
    else if (a === "--project") opts.project = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--also-npm") opts.alsoNpm = true;
    else if (a === "--yes") opts.yes = true;
    else if (a === "--expert-mode") opts.expertMode = true;
    else if (a === "--no-auto-update") opts.noAutoUpdate = true;
    else if (a === "--no-pull") opts.noPull = true;
    else if (a === "--quiet") opts.quiet = true;
    else if (a === "--harness") opts.harness = rest[++i] ?? null;
    else if (a.startsWith("--harness=")) opts.harness = a.slice("--harness=".length);
    else if (a === "--clone") opts.clone = rest[++i] ?? null;
    else if (a.startsWith("--clone=")) opts.clone = a.slice("--clone=".length);
    else if (a === "--toolkit") opts.toolkits.push(rest[++i] ?? "");
    else if (a.startsWith("--toolkit=")) opts.toolkits.push(a.slice("--toolkit=".length));
    else if (a === "--plugins") {
      const list = String(rest[++i] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      opts.toolkits.push(...list);
    }
    else if (a.startsWith("--plugins=")) {
      const list = a.slice("--plugins=".length).split(",").map((s) => s.trim()).filter(Boolean);
      opts.toolkits.push(...list);
    }
    else if (a === "--agent") opts.agent = rest[++i] ?? null;
    else if (a.startsWith("--agent=")) opts.agent = a.slice("--agent=".length);
    else if (a === "--skills") opts.skills = true;
    else if (a === "--all") opts.all = true;
    else if (!a.startsWith("-")) opts.toolkits.push(a);
    else if (a === "--slack-client-id") opts.slackClientId = rest[++i] ?? null;
    else if (a.startsWith("--slack-client-id=")) opts.slackClientId = a.slice("--slack-client-id=".length);
    else if (a === "--config-dir") opts.configDir = rest[++i] ?? null;
    else if (a.startsWith("--config-dir=")) opts.configDir = a.slice("--config-dir=".length);
    else {
      console.error(`ERROR: unknown flag: ${a}`);
      process.exit(64);
    }
  }
  return opts;
}

function printHelp() {
  console.log(`@chimeranext/better-toolkits — harness bootstrap (Phase B)

Usage:
  better-toolkits setup [audit|install|verify] [--project] [--dry-run] [--also-npm] [--skills] [--toolkit <name>] [--agent <name>] [--all] [--config-dir <path>] [--yes] [--expert-mode]
  better-toolkits skills-install (--all | --toolkit <name>...) [--agent <name>] [--project] [--dry-run] [--yes]
  better-toolkits self-update [--harness opencode|cursor|all] [--expert-mode] [--no-pull] [--dry-run] [--quiet]
  better-toolkits auto-update <enable|disable> [--config-dir <path>] [--dry-run]
  better-toolkits doctor
  better-toolkits help

  setup            detect → audit → propose → confirm → install → verify (default: all phases)
  skills-install   npx skills add from package.json "skills" (--all = every agent)
  self-update      git pull --ff-only the monorepo clone + re-sync harness wiring
  auto-update      enable/disable the OpenCode auto-update plugin (idempotent)
  doctor           audit + loaded-state health check (read-only)

Flags:
  --project        mutate ./opencode.json(c) in the cwd (HITL — shared repo config)
  --dry-run        audit + propose only, no writes
  --also-npm       also run the four @chimeranext/* CLI installs
  --slack-client-id <id>  Slack app Client ID for the mcp.slack entry (secret stays {env:})
  --config-dir     override config dir (default ~/.config/opencode)
  --yes            apply without TTY confirm (CI only)
  --expert-mode    author flow: never switch branch, leave a dirty tree alone
                   (default is consumer: always converge on 'main')
  --no-auto-update do not install the OpenCode auto-update plugin (or BETTER_TOOLKITS_AUTO_UPDATE=0)
  --harness <spec> self-update target: opencode | cursor | all (default all)
  --no-pull        re-sync wiring without touching the clone (used by prune)
  --clone <path>   explicit monorepo clone root (or BETTER_TOOLKITS_ROOT)
  --quiet          self-update: no per-step output (plugin/background runs)
  --skills         setup: also run npx skills add for the selected toolkit
  --all            npx skills add <source> --all (every skill, every agent)
  --toolkit <name> marketplace plugin name (repeatable). Bare words after the command count too
  --plugins <list> alias of --toolkit (comma-separated). OpenCode only accepts "all"
                  (installs all); any other selection fails explicitly (fail-closed).
                  Cursor/Claude: selection is handled in /toolkits-initial-setup.
  --agent <name>   skills CLI --agent (cursor, claude-code, opencode, or *). Default *

Auto-update plugin (#110):
  better-toolkits auto-update enable     install/refresh the plugin + mode sidecar
  better-toolkits auto-update disable    remove the plugin (stops background updates)
  Env: BETTER_TOOLKITS_AUTO_UPDATE=0 disables without uninstalling.

Protocol SSOT: ${PROTOCOL}
Claude/Cursor: install better-toolkits-bootstrap@better-toolkits, then /toolkits-initial-setup`);
}

function detectHarness() {
  if (process.env.CLAUDE_PLUGIN_ROOT) return "claude";
  return "opencode";
}

function repoRootFor(opts) {
  return opts.clone || resolveRepoRoot();
}

async function cmdSkillsInstall(opts) {
  const plan = planAgentSkillsInstall(opts, repoRootFor(opts));
  console.log("== skills-install ==");
  if (plan.error) {
    console.error(`ERROR: ${plan.error}`);
    process.exit(64);
  }
  console.log(`  - [${plan.kind}] ${plan.detail}`);
  if (opts.dryRun) {
    applyAgentSkillsInstall(plan, opts);
    return;
  }
  let ok = opts.yes;
  if (!ok) ok = await confirm("Install these skills?");
  if (!ok) {
    console.log("Aborted — no changes applied.");
    process.exit(1);
  }
  const applied = applyAgentSkillsInstall(plan, opts);
  process.exit(applied ? 0 : 1);
}

async function cmdSetup(opts) {
  const harness = detectHarness();
  if (harness !== "opencode") {
    console.log(`Harness '${harness}' detected: the CLI only implements the opencode adapter.`);
    console.log("Use /toolkits-initial-setup (bootstrap plugin) for claude/cursor.");
    process.exit(2);
  }
  const phases = opts.phases.length ? opts.phases : ["audit", "install", "verify"];

  // Toolkit selection: deterministic and fail-closed. The OpenCode harness installs
  // all toolkits; asking for a selection other than `all` is an explicit error.
  const selected = opts.toolkits;
  if (selected.length && !(selected.length === 1 && selected[0] === "all")) {
    console.error("ERROR: the OpenCode harness installs all toolkits (no selector).");
    console.error(`  --plugins/--toolkit=${selected.join(",")} is not accepted; use --plugins all or none.`);
    process.exit(2);
  }

  if (phases.includes("audit")) {
    console.log("== audit ==");
    const report = audit(opts);
    printAudit(report);
    console.log("");
  }

  if (phases.includes("install")) {
    console.log("== propose ==");
    const plan = planInstall(opts);
    for (const s of plan.steps) console.log(`  - [${s.kind}] ${s.detail}`);
    console.log("");
    if (opts.dryRun) {
      console.log("(dry-run: no writes)");
    } else {
      let ok = opts.yes;
      if (!ok) ok = await confirm("Apply these changes?");
      if (!ok) {
        console.log("Aborted — no changes applied.");
        process.exit(1);
      }
      console.log("== install ==");
      applyInstall(plan, opts);
      console.log("");
    }
  }

  if (phases.includes("verify") && !opts.dryRun) {
    console.log("== verify ==");
    const failed = printVerify(verify(opts));
    process.exit(failed ? 1 : 0);
  }
}

function cmdDoctor() {
  console.log("== doctor ==");
  const report = audit({});
  const warns = printAudit(report);
  console.log("");
  console.log("== verify ==");
  const failed = printVerify(verify({}));
  process.exit(warns || failed ? 1 : 0);
}

async function cmdAutoUpdate(opts) {
  const action = opts.autoUpdateAction;
  if (!AUTO_UPDATE_ACTIONS.includes(action)) {
    console.error(`ERROR: auto-update expects ${AUTO_UPDATE_ACTIONS.join("|")}`);
    process.exit(64);
  }
  let plan;
  try {
    plan = planAutoUpdateToggle(opts.autoUpdateAction, opts);
  } catch (err) {
    console.error(`ERROR: ${String(err?.message ?? err)}`);
    process.exit(64);
  }
  if (plan.ok === false) {
    console.error(`ERROR: ${plan.detail}`);
    process.exit(1);
  }
  if (opts.dryRun) {
    console.log(`== auto-update ${opts.autoUpdateAction} (dry-run) ==`);
    console.log(`  ${plan.detail}`);
    return;
  }
  const r = applyAutoUpdateToggle(plan, opts);
  console.log(`[${r.ok ? "OK" : "FAIL"}] ${r.detail}`);
  process.exit(r.ok ? 0 : 1);
}

async function cmdSelfUpdate(opts) {
  const plan = planSelfUpdate(opts);
  const say = opts.quiet ? () => {} : (m) => console.log(m);

  say("== self-update ==");
  say(`clone:   ${plan.cloneRoot ?? "(none found)"}`);
  say(`harness: ${plan.harnesses.join(", ")}`);
  say(`mode:    ${opts.expertMode ? "expert (branch per clone)" : "consumer (branch main)"}`);
  for (const w of plan.warnings) say(`  ! ${w}`);
  for (const s of plan.steps) say(`  - [${s.kind}] ${s.detail}`);
  say("");

  if (!plan.cloneRoot) process.exit(opts.quiet ? 0 : 1);

  const log = opts.quiet ? () => {} : (m) => console.log(`  ${m}`);
  const lockPath = join(resolveConfigDir(opts), ".better-toolkits-self-update.lock");
  const run = () => applySelfUpdate(plan, { ...opts, log });
  const results = opts.dryRun ? run() : withUpdateLock(run, { lockPath });

  if (results === null) {
    say("another self-update is already running — skipped");
    process.exit(0);
  }
  const failed = results.filter((r) => r.ok === false);
  say("");
  for (const r of results) {
    say(`  [${r.ok ? (r.skipped ? "skip" : "OK") : "FAIL"}] ${r.detail}`);
  }
  process.exit(failed.length ? 1 : 0);
}

const opts = parseArgs(process.argv.slice(2));
if (opts.cmd === "help" || opts.cmd === "--help" || opts.cmd === "-h") printHelp();
else if (opts.cmd === "setup") await cmdSetup(opts);
else if (opts.cmd === "skills-install") await cmdSkillsInstall(opts);
else if (opts.cmd === "self-update") await cmdSelfUpdate(opts);
else if (opts.cmd === "auto-update") await cmdAutoUpdate(opts);
else if (opts.cmd === "doctor") cmdDoctor();
else {
  console.error(`ERROR: unknown command: ${opts.cmd}`);
  printHelp();
  process.exit(64);
}
