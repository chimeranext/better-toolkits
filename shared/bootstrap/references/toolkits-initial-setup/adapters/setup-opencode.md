# setup-opencode — OpenCode adapter for /toolkits-initial-setup

**Protocol SSOT** for OpenCode stderr + optional npm plugin registration. Invoked by
`/toolkits-initial-setup` (Claude/Cursor bootstrap) or `npx @chimeranext/better-toolkits setup`
(headless). Default flow: **audit → install → verify**.

## CLI entry (no product plugin required)

```bash
npx @chimeranext/better-toolkits setup
```

| Flag | Behavior |
|------|----------|
| (default) | detect → audit → propose → **wait for TTY confirm** |
| `--dry-run` | Audit + propose only |
| `--yes` | Apply after non-interactive confirm (CI only; not default) |

Until npm publish, from monorepo clone:

```bash
node shared/bootstrap/cli/bin/better-toolkits.js setup
```

## Honest scope (read this to the user once)

OpenCode does **not** consume Claude Code `hooks/hooks.json` / shell matchers.

| Surface | What this adapter does |
| --- | --- |
| **Stderr baseline** (`local.mnm-no-stderr-redirect`) | **Yes** — copy the dependency-free `opencode-plugin.ts` to the global discovery dir as `~/.config/opencode/plugins/mnm-no-stderr-redirect/index.ts` (no `"plugins"` entry - file entries are rejected on v2.0.5) |
| **npm OpenCode packages** (`@chimeranext/…`) | **Optional** `--also-npm` — run their `install` (commands/skills assets + package name in `"plugins"`) |
| **Claude-only hooks** (MNM hygiene, atomic, QA, aaarrr spend-safety, …) | **No** — stay on Claude marketplace plugins until dedicated OpenCode adapters exist |

“All toolkit hooks on OpenCode” today means: **one installed stderr adapter
copy for the whole monorepo** (every toolkit vendors the same detector source)
**plus** optional npm CLIs — not ten installed copies of the same plugin
(same plugin id) and not Claude `hooks.json`.

Key name is **`"plugins"`** (OpenCode V2) for npm packages / plugin
directories only. Do not write legacy `"plugin"` (singular), and do not
register the stderr adapter file itself there — the server rejects file
entries (`configured plugin path must be a directory`, observed v2.0.5) and
does not expand `~`. The adapter loads from the discovery dir with no config
entry at all.

## Arguments (slash command or CLI)

```
[audit | install | verify] [--project] [--dry-run] [--also-npm] [--config-dir <path>]
```

- Empty phase list → run **audit → install → verify** in order.
- `--project` → mutate `./opencode.json` or `./opencode.jsonc` in the cwd (HITL —
  shared repo config).
- Default config dir → `~/.config/opencode` (user).
- `--dry-run` → print planned edits; no writes.
- `--also-npm` → after stderr registration, offer/run the four CLI installs:
  `@chimeranext/make-no-mistakes`, `@chimeranext/atomic-design-toolkit`,
  `@chimeranext/business-model-toolkit`, `@chimeranext/app-gtm-release-toolkit`
  (each with their own `--dry-run` when requested).

## Resolve stderr adapter path (one only)

Prefer, in order:

1. `$BETTER_TOOLKITS_ROOT/shared/hooks/stderr/adapters/opencode-plugin.ts` if set and exists.
2. Walk up from cwd for `shared/hooks/stderr/adapters/opencode-plugin.ts`
   (monorepo root contains `.claude-plugin/marketplace.json` + `toolkits/`).
3. Fallback: any single toolkit copy under `toolkits/<name>/hooks/stderr/adapters/opencode-plugin.ts`.

**Never** install more than one stderr copy (same plugin id). If audit finds
multiple installed copies or stale `"plugins"` file entries, warn; install
collapses to the single discovery-dir copy (ask HITL before deleting user
files outside the managed dir).

## Vendor rule — checksums come from the release, never hardcoded

For any script that downloads a release asset (`shared/bootstrap/scripts/setup-*.sh`):

- Pin the **VERSION** (the tag/revision). That is the pin.
- Fetch the release's own checksum manifest (e.g. `SHASUMS.txt`) and verify the
  downloaded asset against it at install time.
- **Never** hand-copy a sha256 into the script as a default/expected constant. A
  hardcoded hash is a fragile pin: it goes stale when a release is rebuilt, and
  it creates a second source of truth that drifts.

Enforced by `scripts/lint/detect_hardcoded_checksum.py` (pre-commit hook
`no-hardcoded-checksum`).

## Install the stderr baseline (discovery dir, no config entry)

Copy (never symlink — the loader follows realpath for resolution) the
resolved adapter file to the global discovery dir, renamed as `index.ts`:

```bash
PLUGIN_DIR=~/.config/opencode/plugins/mnm-no-stderr-redirect
mkdir -p "$PLUGIN_DIR"
cp "$ADAPTER" "$PLUGIN_DIR/index.ts"  # bytes must match the repo source
```

`ADAPTER` is the resolved path from the section above. No `"plugins"` array
entry is needed or wanted: the server auto-loads direct files and package
dirs under `~/.config/opencode/plugins/`, while file entries in the array are
rejected (`configured plugin path must be a directory`, observed v2.0.5) and
`~` is not expanded there. The adapter is dependency-free (no npm install),
so the copy loads standalone.

Idempotent: skip the copy when the installed bytes already match the source.

## Install the opinionated notifier (`opencode-notifier`)

Install + configure `@mohak34/opencode-notifier@latest` so alerts show the session
subject instead of the project folder, without the OpenCode logo, and with
HITL labels only on events that need the human.

```bash
opencode plugin add @mohak34/opencode-notifier@latest
cp "$BETTER_TOOLKITS_ROOT/shared/bootstrap/references/toolkits-initial-setup/adapters/opencode-notifier.json" \
  ~/.config/opencode/opencode-notifier.json
bash "$BETTER_TOOLKITS_ROOT/shared/bootstrap/scripts/patch-opencode-notifier-sanitize.sh"
```

The last step applies an **idempotent Markdown-sanitization patch** to the
installed plugin so `{sessionTitle}` renders without `*emphasis*` artifacts.
Re-run it after every `opencode plugin update` (which restores the pristine
file). The patch helper lives at
`shared/bootstrap/scripts/patch-opencode-notifier-sanitize.sh`.

The template (`opencode-notifier.json` next to this file) is the SSOT for the
opinionated defaults:

- `showSessionTitle: true` — title/body use `{sessionTitle}` (the real subject),
  not the folder name.
- `showIcon: false` — no OpenCode logo.
- `suppressWhenFocused: false` — **opt-in**; default OFF (always notify). Set to
  `true` only if the user explicitly wants quiet-while-focused.
- `focusOnClick: true` — clicking the notification returns to the session.
- Messages: `complete`/`subagent_complete` = plain `{sessionTitle}`; `question`
  and `permission` carry the HITL label (they need the human).

**Avoid duplicate toasts:** when herdr is also present, set herdr
`[ui.toast] delivery = "terminal"` (in-app) or disable its system toast so only
the notifier posts to the desktop.

**Free `ctrl+b` for opencode backgrounding:** opencode binds `ctrl+b` to
`session.background` ("move running work to the background"). herdr's default
prefix key is also `ctrl+b`, which intercepts the keystroke first. When herdr is
present, set `[keys] prefix = "ctrl+a"` in `~/.config/herdr/config.toml` so
opencode keeps `ctrl+b` for its own background action.

**Policy enforcement (machine-readable):** install the org policy + consumer
workflow into each bootstrapped monorepo:

```bash
bash "$BETTER_TOOLKITS_ROOT/shared/bootstrap/scripts/setup-policies.sh" --target <repo>
```

This copies `policies.yml` + `apply-policies.sh` + `.github/workflows/apply-policies.yml`
so the repo honors `repository_dispatch(policies-updated)` and reports drift via
`/audit-policies`. The OpenSpec pipeline discipline (no shortcuts) is mandatory.

## `opencode.json(c)` merge

Propose one **`skills`** entry per selected toolkit (adapters only register
the stderr hook; without `skills` entries opencode2 sees zero monorepo
commands). The **`plugins`** array is only for npm packages / plugin
directories — never for the stderr adapter file.

Toolkit skills (the stderr baseline needs no config entry — it loads from the
discovery dir installed above):

```jsonc
{
  "skills": [
    "/absolute/path/to/better-toolkits/toolkits/<toolkit>/skills"
  ]
}
```

Per-toolkit **npm** packages may add their own `plugins` entries — merge all requested toolkits in one
proposal; user approves the combined diff.

### Config file resolution

1. Prefer existing `opencode.json`, else `opencode.jsonc`, else create `opencode.json`.
2. Merge with comment-preserving edits when the file is jsonc (`jsonc-parser` /
   `toolkits/make-no-mistakes-toolkit/src/lib/merge-opencode-config.ts` → `addPluginToConfig`). Prefer calling:

   ```bash
   # From make-no-mistakes package root (after build), or via tsx in a clone:
   node --import tsx -e '
   import { addPluginToConfig } from "./src/lib/merge-opencode-config.ts";
   import { resolveConfigDir } from "./src/lib/paths.ts";
   const dir = resolveConfigDir(process.env.OPENCODE_CONFIG_DIR);
   const plugin = process.env.MNM_STDERR_PLUGIN_PATH;
   console.log(JSON.stringify(await addPluginToConfig(dir, plugin, process.argv.includes("--dry-run")), null, 2));
   '
   ```

   Set `OPENCODE_CONFIG_DIR` for `--project` (cwd) or `--config-dir`.
   `addPluginToConfig` is for npm packages / plugin directories only - never for the stderr adapter file (it loads from the discovery dir).

3. Idempotent: skip entries already present; never duplicate.

## Phase 1 — Audit

Report a table:

| Check | Result |
| --- | --- |
| Config file path | … |
| `"plugins"` array | list entries (the stderr adapter file must NOT be here) |
| Stderr discovery copy | `~/.config/opencode/plugins/mnm-no-stderr-redirect/index.ts` present + bytes match source? |
| Auto-update plugin | `~/.config/opencode/plugins/better-toolkits-auto-update/index.ts` present + bytes match? mode sidecar (`config.json`) branch = consumer/expert? |
| Plugin loaded | `opencode plugin list` shows `local.mnm-no-stderr-redirect`? (present is not loaded) |
| Duplicate stderr installs | none / list |
| Legacy key `"plugin"` (singular) | warn if present — migrate to `"plugins"` |
| `skills` entries (one per installed toolkit) | list / missing → agent cannot auto-invoke toolkit skills (note: skills do NOT appear in `/` autocomplete — see `commands/` row) |
| `commands/` autocomplete wiring | `~/.config/opencode/commands/<plugin>/<cmd>.md` symlinks present? missing → nothing in `/` suggestions despite skills loading; fix with `shared/bootstrap/scripts/setup-opencode-commands.sh` |
| npm packages registered | which of the four |
| Claude hooks.json in repo | note: not loaded by OpenCode |

## Phase 2 — Install

1. If `--project`: **HITL** — ask before writing shared `opencode.json(c)`.
2. Resolve adapter path; fail if missing on disk.
3. Copy the adapter to the discovery dir per the section above (or `--dry-run` preview of the copy).
4. Wire slash commands for autocomplete (skills alone never surface in `/`
   suggestions — OpenCode only discovers Markdown under `commands/` dirs):

   ```bash
   shared/bootstrap/scripts/setup-opencode-commands.sh        # link all
   shared/bootstrap/scripts/setup-opencode-commands.sh --dry-run  # preview
   ```

   Idempotent; names follow install names in `.claude-plugin/marketplace.json`
   (e.g. `/make-no-mistakes/implement`).
5. Wire one **`skills`** entry per toolkit in `opencode.json(c)` (all ten
   `toolkits/*/skills` dirs, absolute paths — see "`opencode.json(c)` merge"
   above). This step is REQUIRED, not optional: OpenCode has no marketplace
   concept, so without it skills-only toolkits are unreachable —
   `venture-studio-toolkit` ships 22 skills and 0 commands, and commands
   wiring alone leaves it with nothing invokable.
6. If `--also-npm`: for each package, run `npx --yes <pkg> install` with matching
   `--config-dir` / `--dry-run` / force policy consistent with existing CLIs.
   Do not claim stderr is covered by npm install alone.
7. Ensure shells export `{env:}` MCP secrets (#52): `setup` plans an idempotent
   `shell-env` step that appends one `source …/mcp-secrets.env` line per
   *existing* `~/.bashrc` / `~/.zshrc` (never creates rc files, never touches
   secret values). When `SLACK_MCP_CLIENT_SECRET` is still absent and stdin is
   a TTY, `setup` prompts for the value right there (GUI via zenity/kdialog,
   else terminal no-echo) through `setup-opencode-mcp-slack.sh`, which persists
   it mode 0600 — the same script `/secret-input` users run manually.
   Non-interactive runs only print the manual next steps; `audit` flags an
   unsourced or unexported secret as `(!)`. The OAuth code exchange runs in
   the opencode SERVER process, so `setup` also prints `opencode service
   restart` before auth: a server started before the secret existed sends an
   empty secret and Slack answers `bad_client_secret` even with the secret
   correctly exported in every shell (#52).
7. Wire the canonical 14 MCP servers (`slack`, `linear`, `chrome-devtools-mcp`,
   `context7`, `deepwiki`, `stitch`, `dart`, plus the 7 local better-toolkits
   servers) into `mcp.servers` — idempotent merge, secrets only as `{env:}` refs.
   CLI: `setup install [--slack-client-id <id>]`.
   Browser-OAuth servers (`slack`, `linear`) still need the user's `/mcps`
   sign-in afterwards; that step is never automatable.
   For Slack specifically, after wiring the server run §8–§10 of
   `opencode-mcp-config/protocol.md` **to completion and without exceptions**
   (fresh OAuth flow, `mcp list`/`debug`, kill any hung auth, verify
   `echo ${#SLACK_MCP_CLIENT_SECRET}` > 0, `opencode service restart`,
   relaunch with inherited env — no `2>/dev/null`, no HTTPS downgrade, no
   skipped steps). This is mandatory, not a HITL option; only `linear`
   falls back to a manual `/mcps` sign-in.

   **Setup flow (agent-facing, Slack MCP):** before doing anything, ask the user
   one clean question with exactly these two options — never the technical
   `§1 variante v2 / redirectUri / app-assistant` jargon:

   - **A) Ya tengo mi Slack App configurada y tengo a mano el Client ID y el
     Client Secret.** → collect both (GUI form or terminal, no echo) and wire
     `setup install --slack-client-id <id>` + `setup-opencode-mcp-slack.sh`,
     then run §8–§10 to completion.
   - **B) Necesitamos configurar nuestro Slack App ID desde cero.** → walk
     §2–§7 of `opencode-mcp-config/protocol.md` first (create app, scopes,
     redirect URIs, enable MCP toggle), then continue as A.

## Phase 3 - Verify

 1. Discovery copy exists and bytes match the repo source; `opencode plugin list`
    shows `local.mnm-no-stderr-redirect` (loaded - presence alone is not enough).
 2. `shared/bootstrap/scripts/setup-opencode-commands.sh --check` -> `CHECK OK`
    (exit 0 = every expected symlink resolves; orphans pruned on next run).
 3. Auto-update plugin: `opencode plugin list` shows `local.better-toolkits-auto-update`;
    the sidecar records the chosen branch mode; `better-toolkits self-update --dry-run`
    reports the planned pull without applying it.
 4. Offline gate: `python3 shared/hooks/stderr/detect.py --command "$(cat /tmp/opencode/probe.txt)"`
    -> exit **2**, where probe.txt holds a silenced-stderr command written with
    your editor (never type the literal in the shell - the live hook blocks it
    before it runs; that block IS the next check).
 5. Live gate: submit any silenced-stderr command -> expect rejection with
    `PROHIBIDO: no se permite redirigir stderr ...`. A clean command still runs.
 6. No restart needed in the common case - the server hot-reloads the discovery
    dir. If the id is missing from `plugin list`, `opencode service restart`
    is the fallback.
 7. Opt-out reminder: `"plugins": ["-local.mnm-no-stderr-redirect"]` or
    `MNM_DISABLE_STDERR_HOOK=1`.

```bash
npx @chimeranext/better-toolkits doctor
```

Confirm `opencode plugin list` shows `local.mnm-no-stderr-redirect` loaded,
without duplicates unless the user opted out. Then confirm a new session
advertises toolkit skills (e.g. `implement`) - if none appear, the `skills`
array is missing or mispointed (restart is only a fallback).

## Auto-update (default ON — #110)

OpenCode keeps better-toolkits fresh by pulling the **monorepo clone** at startup
and re-running the wiring. No npm publish is involved.

**Plugin** — `shared/bootstrap/opencode-plugins/better-toolkits-auto-update/index.ts`,
installed as a discovery-dir copy at `~/.config/opencode/plugins/better-toolkits-auto-update/index.ts`
(like the stderr adapter: copy, never symlink, never a `"plugins"` entry). At startup it
spawns `better-toolkits self-update --harness opencode` **detached** (no session latency),
with a single-flight lock and an optional throttle
(`BETTER_TOOLKITS_AUTO_UPDATE_INTERVAL_HOURS`, default 0 = every startup).

**Mode sidecar** — `~/.config/opencode/plugins/better-toolkits-auto-update/config.json`:

```json
{ "cloneRoot": "/abs/path/to/better-toolkits", "expertMode": false, "branch": "main" }
```

`expertMode: true` (author) makes the background run keep the current branch and skip a
dirty tree; `false` (consumer) always converges on `main`. The sidecar is written by
`setup` and preserved by `auto-update enable`.

**Why not the third-party `opencode-plugin-auto-update`?** It migrates `"plugins"` →
legacy `"plugin"` (singular) — the opposite of the OpenCode V2 contract above — and it
only updates npm-registry entries of the plugins array, while our wiring is a
discovery-dir copy + `commands/` symlinks + `skills` entries. It also rewrites
`opencode.json` in a background process with no consent.

**Control surface:**

```bash
better-toolkits auto-update enable     # install/refresh the plugin + sidecar
better-toolkits auto-update disable    # remove the plugin (stops background updates)
BETTER_TOOLKITS_AUTO_UPDATE=0          # soft-disable without uninstalling
```

Slash commands: `/enable-better-toolkits-auto-update`, `/disable-better-toolkits-auto-update`.
Manual refresh: `/refresh-better-toolkits-cache`. Purge: `/prune-better-toolkits-cache`.

## Marketplace parity

OpenCode users may still use Claude marketplace plugins in hybrid setups — run the Claude adapter
audit if `claude` is also detected.

## Non-goals (v1)

- Porting Claude PreToolUse/PostToolUse shell catalogs to OpenCode TypeScript plugins.
- Registering all ten vendored `opencode-plugin.ts` copies.
- Integrating third-party `opencode-hooks` / `oh-my-opencode-hooks` npm packages
  (different product — Claude-hook compat layer). Document as optional external
  if the user already uses them; do not require them.

## Local MCP servers: Node must be on the server's PATH

`npx`-based local servers (e.g. `chrome-devtools-mcp`) fail with a bare
`Connection closed` when the OpenCode **server process** cannot resolve `node`
(their binaries use a `#!/usr/bin/env node` shebang; your interactive shell
PATH from `~/.bashrc` does not apply to the server). Reproduced 2026-09-21:
manual stdio handshake worked, server log only said `Connection closed`.
Fix — pin `environment.PATH` on the server entry (no shell expansion in JSON,
so spell the full value):

```json
{
  "chrome-devtools": {
    "type": "local",
    "command": ["<abs-path>/npx", "-y", "chrome-devtools-mcp@latest"],
    "environment": {
      "PATH": "<node-bin-dir>:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
    }
  }
}
```

Reference: [chrome-devtools-mcp README](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/README.md)
(OpenCode snippet), [troubleshooting](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/docs/troubleshooting.md)
(WSL section: needs a Linux-side Chrome only when a tool actually launches a browser).

## Canonical MCP set (SSOT — do not invent other lists)

Every OpenCode session must converge on exactly these servers. This section
exists because sessions diverged (one claimed `/toolkits-initial-setup`
defines no MCP list — true at the time — while the user asserted five).
The list below is now the single source of truth.

| Server | Type | Config | Auth |
|---|---|---|---|
| `slack` | remote `https://mcp.slack.com/mcp` | own-app OAuth: `client_id` + `client_secret: "{env:SLACK_MCP_CLIENT_SECRET}"` + `redirect_uri: http://localhost:3118/callback` | browser OAuth (`opencode mcp auth slack`); see `../opencode-mcp-config/protocol.md` |
| `linear` | remote `https://mcp.linear.app/mcp` | OAuth default | browser OAuth (`opencode mcp auth linear`) |
| `notion-chimeranext` | local `node ~/.local/share/better-toolkits/mcp/notion-chimeranext/server.js` | `NOTION_API_KEY: "{env:NOTION_API_KEY}"` — official Notion server (native remote notion is NOT canonical) | integration token (`/secret-input`) |
| `linear-chimeranext` | local `node ~/.local/share/better-toolkits/mcp/linear-chimeranext/server.js` | `LINEAR_API_KEY: "{env:LINEAR_API_KEY}"` | API key |
| `slack-chimeranext` | local `node ~/.local/share/better-toolkits/mcp/slack-chimeranext/server.js` | `SLACK_BOT_TOKEN: "{env:SLACK_BOT_TOKEN}"` | bot token |
| `posthog-chimeranext` | local `node ~/.local/share/better-toolkits/mcp/posthog-chimeranext/server.js` | `POSTHOG_HOST` / `POSTHOG_PERSONAL_API_KEY` / `POSTHOG_PROJECT_ID` env refs | personal API key |
| `google-workspace-apps` | local `npx -y tsx ~/.local/share/better-toolkits/mcp/google-workspace-apps/google-for-rclone.ts` | rclone own credentials | OAuth setup script |
| `social-media-ads-mcp` | local `npx -y tsx ~/.local/share/better-toolkits/mcp/social-media-ads-mcp/src/server.ts` | vendor API keys via env | vendor keys |
| `stitch-chimeranext` | local `node ~/.local/share/better-toolkits/mcp/stitch-chimeranext/server.js` | `STITCH_GCP_PROJECT` / `STITCH_PROJECT_ID` env refs | GCP project |
| `chrome-devtools-mcp` | local `npx -y chrome-devtools-mcp@latest` (abs path) | + `environment.PATH` with node bin dir (see Node-PATH section above) | none |
| `context7` | remote `https://mcp.context7.com/mcp` | no headers (anonymous rate limit); add `Authorization: Bearer {env:CONTEXT7_API_KEY}` only for higher limits | none (or API key) |
| `deepwiki` | remote `https://mcp.deepwiki.com/mcp` | no headers for public repos; private repos use `https://mcp.devin.ai/mcp` with `Authorization: Bearer {env:DEVIN_API_KEY}` (never in clear JSON) | none (public) |
| `stitch` | local `npx -y google-stitch-mcp@latest` | **disabled until auth is resolved**: `X-Goog-Api-Key` must never be exposed — pending proxy-with-env design | blocked |
| `dart` | local `<abs-path>/dart mcp-server --force-roots-fallback` | absolute binary path (no npx/PATH dependency) | none |

Rules:
- Server key must be exactly `chrome-devtools-mcp` (never shortened).
- Secrets only via `{env:VAR}` + 0600 env files (`/secret-input` → `/secret-use` → `/secret-clear`); never in clear JSON, chat, or logs.
- Remote-without-key is acceptable where the vendor allows anonymous limits (context7, deepwiki for public repos); do not invent API keys.

## Deprecated command

**`/make-no-mistakes:opencode-setup` was removed** — use this adapter via
`/toolkits-initial-setup` or `npx @chimeranext/better-toolkits setup`.

## Related

- [`docs/opencode-stderr.md`](../../../../docs/opencode-stderr.md) (monorepo)
- [`shared/hooks/stderr/README.md`](../../../../shared/hooks/stderr/README.md)
- [`protocol.md`](../protocol.md) — bootstrap orchestration
- [`../opencode-mcp-config/protocol.md`](../opencode-mcp-config/protocol.md) —
  remote MCP servers with OAuth on OpenCode (Slack worked example)
