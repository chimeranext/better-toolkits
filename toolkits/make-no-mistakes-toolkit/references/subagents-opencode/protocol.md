# /subagents-opencode — protocol SSOT

This pattern is **agnostic** subagent-driven development (inspired by
`superpowers/subagent-driven-development`). **herdr** (Linux/WSL) and **herdrm**
(macOS) run subagents as TUI workers in independent processes. This protocol uses
the herdr orchestration capabilities (`herdr-orchestration`), adapted to the real
CLI `herdr` (not `rtk herdr`).

## Pipeline & parity (mandatory)

- **Parity:** one issue equals one OpenSpec change, one worktree, and one PR.
  Keep this invariant for every delegated task.
- **Between intermediate commits:** when the branch carries OpenSpec changes, run
  `/opsx-sync` before each next logical commit (CLG §5).
- **Gate:** the controller accepts a worker result as done only after task review,
  diff review, and `/dogfood`. Ship through `/ready-to-review-mergeable`.
- Workers never push on their own. Pushes are controller plus HITL.

## Pattern (controller)

1. **Dispatch a fresh implementer per task.** Context stays isolated. The worker
   builds only what it needs. It does not inherit the session.
2. After each task, do **task review**: compliance with the spec and code
   quality. Never skip it. The implementer self-review does not replace it.
3. Use a **fix loop** when the review reports findings. Cap the rounds. When the
   task does not converge, apply **Ruling** and move on.
4. Do a **final review** of the whole branch after all tasks finish.
5. Keep a **ledger** (`progress.md`) as a recovery map. It survives compaction.
   Record every `Ruling`.

## Key rules (from the pattern)

- Use one implementer per task. Do not dispatch implementers in parallel
  (conflicts).
- The implementer does not dispatch subagents (no helpers, no reviewer).
- The controller runs all tasks without pausing to ask. It stops only for:
  irreversible or destructive operations, sensitive security actions, or
  external effects (merge, push to a shared branch, publish).
- The controller keeps its context to coordinate. Artifacts pass as files, not
  pasted into the prompt.

## Git governance (mandatory)

The controller owns git-state mutations and applies the same discipline the
Better profile documents (merge via merge commit, patch-equivalence detection,
clean main working tree). Pushes and merges are controller plus HITL; the rules
below are mandatory.

- **Merge discipline:** merge the pull request with a merge commit (`--merge`)
  — never `--rebase` nor `--squash`. A local rebase is allowed only to *update*
  a branch; it does not change how the PR is merged.
- **HITL before every merge:** require an explicit human OK (plan + Yes/No
  question) before every merge. Never auto-merge. Trunk→release integration
  (e.g. `dev` → `main`) requires explicit authorization and is never left
  pending as an open task.
- **Detecting a merged branch (patch-equivalence):** do not rely on ancestry
  (`git merge-base --is-ancestor`) — squash/rebase rewrite hashes, producing
  false positives. Use `git cherry <base> <branch>`; no `+` line means the
  branch's content is already in `<base>`.
- **Clean working tree + worktree-only:** the main working tree stays on the
  trunk and clean; all new work lives in `.agents/worktrees/<slug>`. Reject a
  push when `git status --porcelain` shows uncommitted changes.
- **Worktree build-artifact symlink (enforced):** a linked worktree's
  `node_modules` MUST be a symlink to the shared gitignored cache before any
  build; the repo's pre-commit/pre-push guard SHALL reject a commit/push from a
  worktree missing that symlink. Each repo provides its own mechanism (e.g.
  `make symlink-build` or a `worktree-symlink-*` script). A
  `ERR_MODULE_NOT_FOUND` failure means the symlink was not applied — apply the
  gate, do not bypass it. Enforces **BGI** (`build-artifacts-gitignore.md`) and
  **WTD** (`worktree-discipline.md`).
- References: **NSQ** (`no-squash-merge.md`), **GGT** (`gitflow-trunk.md`),
  **MPH** (`main-protections-hitl.md`), **BrS** (`branching-strategy.md`),
  **WTD** (`worktree-discipline.md`), **BGI**
  (`build-artifacts-gitignore.md`) under `shared/references/engineering-standards/`.

---

## herdr orchestration (operational reference)

> Real CLI: **`herdr <sub> …`**. The compozy/kb CLI uses `rtk herdr …`. Here you
> use only `herdr`. All capabilities are verified against `herdr 0.9.5`.

## herdr invariants

- Manage the caller workspace (`HERDR_WORKSPACE_ID`), unless the user names
  another target.
- Resolve context from `HERDR_WORKSPACE_ID`, `HERDR_TAB_ID`, and
  `HERDR_PANE_ID` (injected into each pane) before any fallback.
- Direct workers by ids parsed from JSON: agent name for `agent …`, `w2:t3` /
  `w2:p4` for tab/pane. Never guess by position.
- Use `--no-focus` on every creator verb (`tab create`, `worktree create`). Use
  focus verbs only when the user asks.
- Retire each worker when its assignment ends (see Retire workers).

## Preflight

```bash
herdr status                 # server running + socket
herdr integration status     # the selected runtime must show `current`
herdr pane current --current # ids of caller pane / tab / workspace
herdr agent list             # agents already running
```

Install or update **only** the selected runtime integration:
`herdr integration install <runtime>` (for example `opencode`, `claude`,
`codex`). When a runtime shows `outdated (vN < vM)`, update it before delegating.
Agent-state detection fails when the integration is outdated. Reuse the preflight
in the same workspace while the daemon and integrations stay unchanged.

## Workers are TUIs, not headless

A worker is an interactive TUI (`opencode`, `claude`, `codex`, and so on),
started with `herdr agent start`. It verifies identity and returns only when the
TUI is ready. Headless runners (`claude -p`, `codex exec`, JSON streams in a
pane) do not report status. `agent wait` never fires, and the delegation dies
silently. When a pane fills with JSON lines, interrupt it
(`pane send-keys <id> ctrl+c`) and restart with `agent start`.

## Start workers

One worker uses one named tab. Each worker needs two names:

- **tab label** — `<model>: <slice>`, for example `opus: fix loops`. Free text,
  short.
- **agent name** — the slice as a slug, for example `fix-loops`. It must match
  `[a-z][a-z0-9_-]{0,31}` and be unique among live agents.

```bash
# 1. named tab -> returns .result.tab.tab_id and .result.root_pane.pane_id
herdr tab create --workspace "$HERDR_WORKSPACE_ID" --cwd "$PWD" \
  --label "opus: fix loops" --no-focus

# 2. worker TUI in that tab root pane; native flags after `--`
herdr agent start fix-loops --kind opencode --pane <root_pane_id> -- \
  --standalone --auto --prompt "<subordinate>"
herdr agent start audit-auth --kind codex --pane <root_pane_id> -- --yolo
```

Record `tab_id`, `pane_id`, and the agent name in the ledger. Retire and reads
need them. `agent start` succeeds only when herdr detects a ready worker. A
non-zero exit means the start failed. Read the root pane
(`pane read <pane_id> --source visible`) before retrying. Verify the label with
`herdr tab list --workspace "$HERDR_WORKSPACE_ID"`. When the label defaults,
run `tab rename <tab_id> "opus: fix loops"`.

**Verify subordination before continuing.** The initial subordinate MUST be
passed as argv in `agent start` (see above). Starting bare and sending the task
afterwards with `agent prompt` creates a top-level session (`parent_id` null),
not a subordinate. After start, confirm the worker session is subordinate to
this controller (via `herdr agent list` / `agent explain <pane_id> --json`):
if it came up top-level, retire it and restart with the subordinate as argv —
do not send the task as a follow-up prompt to a bare session.

> Note: `--kind` supports `opencode`, `claude`, `codex`, and so on. See
> `herdr agent start --help`. The opencode flag for unattended workers comes from
> the integration. For claude/codex use `--dangerously-skip-permissions` /
> `--yolo`.

## Send prompts to running TUIs

Pass the initial subordinate as argv. The session works immediately. For
follow-ups use `agent prompt`. It sends text plus Enter atomically. `--wait`
blocks until the worker settles:

```bash
herdr agent prompt fix-loops "<follow-up prompt>" --wait --timeout 300000
```

A trailing `\n` in `pane send-text` does not send (the TUI renders it as a soft
newline). When `--wait` returns `agent_prompt_stalled`, the worker never changed
state. Read the screen and resend.

## Delegation subordinates

Each worker prompt is a standalone contract, called a **subordinate**. It
includes:

- repo path and exact goal
- worker role and model
- execution mode: direct (default) or plan-first (user-activated)
- files, packages, and surfaces in scope
- files and behaviors explicitly out of scope
- claimed files and work slice (to avoid conflicts)
- dependencies and the current contract or interface it can rely on
- expected evidence: changed files, commands with results, verified inputs,
  artifacts, remaining uncertainty
- verification ownership: the worker verifies and the controller runs integration
  and final verifications
- stopping conditions: unexpected code shape, repeated command failure, auth or
  model block, edits outside scope

Assign coherent outcomes that can proceed independently. When a consumer depends
on an unresolved interface, resolve it first, or keep producer and consumer under
one owner. Tell workers they share the codebase. They must preserve others'
changes and report interface changes before dependent work proceeds. Reuse the
same worker for related integration fixes. Send the changed contract and the
remaining work, not a fresh discovery assignment.

## Isolation with worktrees

When workers edit overlapping files in parallel, give each worker an isolated
worktree. herdr manages it natively as its own workspace:

```bash
herdr worktree create --workspace "$HERDR_WORKSPACE_ID" \
  --branch <slug> --label "<slug>" --no-focus --json
```

Create the worker tab inside that workspace (`tab create --workspace
<worktree_workspace_id>`) so its cwd is the isolated checkout. This monorepo
convention puts worktrees in `.agents/worktrees/<slug>`.

### Subordinate location and naming (mandatory)

Write every **subordinate** (delegation contract) **inside the work tree of
the work**, never in the repo root or the main checkout. Its resulting
**evidence is durable**: write it at its final repo path *inside* the
worktree, mirroring the layout it will have after integration — never at the
worktree root (the worktree root becomes the repo root when the branch lands):

```text
.agents/worktrees/<slug>/subordinate-<task>.md                      (scratch, gitignored, never committed)
.agents/worktrees/<slug>/openspec/changes/<change>/evidence/evidence-<task>.md   (change-bound work)
.agents/worktrees/<slug>/toolkits/<toolkit>/evidence/evidence-<task>.md          (toolkit-bound work)
```

Rules:

- The subordinate is a physical file in that worktree. Pass it to the worker as
  start argv or via prompt.
- Naming is fixed: `subordinate-<task>.md` (kebab-case). Do not invent other
  names. An earlier ad-hoc scheme was discarded.
- Never put subordinates in `$REPO_ROOT/` (root) or outside
  `.agents/worktrees/`. When the work belongs to a branch or PR, its
  subordinate lives in that worktree.
- Evidence never lands at the worktree root: a root-level `evidence-*.md` in
  the worktree becomes a root-level file in the repo after integration. The
  git hook and code-smells detector reject that placement (see WTD).
- The controller ledger `progress.md` stays in the canonical protocol location
  (next to this file). Do not duplicate it in worktrees.

## Worker tracking

Orchestrations are long. A worker is never abandoned because a wait expires.
Block on the native herdr state at **verification intervals of 3–5 min** (by
slice weight), instead of polling screens:

```bash
herdr agent wait fix-loops --until done --timeout 300000     # completeness check-in
herdr agent wait fix-loops --until blocked --timeout 300000  # question or menu
herdr pane wait-output <pane_id> --match "<text>" --timeout 300000
```

Controller reads do not mark a tab as seen. An unfocused worker settles in
`done`, not `idle`. Wait for `done`. `--timeout` is the verification interval,
never a deadline. On expiry, read the screen (`herdr agent read fix-loops --source
recent-unwrapped --lines 120`) and re-enter the wait. Iterate until terminal
state, a question, or a stop condition. When a status looks wrong, debug with
`herdr agent explain <pane_id> --json`.

Keep a compact ledger in task or handoff notes. It records:

- controller identity
- agent name, tab label, role, model
- workspace, tab, and pane ids
- goal and start time
- status (starting, planning, plan-review, plan-accepted, running, blocked,
  reported, verified, retired)
- claimed files
- reported commands and results
- controller verification
- final disposition (accepted, rejected, superseded, blocked)

Rename the label as the slice changes, and announce milestones without stealing
focus:

```bash
herdr tab rename <tab_id> "opus: fix loops (verifying)"
herdr notification show "Workers done" --body "2/2 verified" --sound done
```

## Notification / attention (gaps 1–4)

The wait is the source of truth, but the human needs **alerts** when a worker
blocks or finishes, not only controller polling.

- **opencode notifier (recommended for the opencode harness):**
  `@mohak34/opencode-notifier`. Subscribe to rich events: `permission`,
  `complete`, `subagent_complete`, `question`, `error`, `user_cancelled`,
  `plan_exit`. Set `showSessionTitle: true` so the alert shows the session
  subject (not only the folder name), and `focusOnClick: true` to return to the
  worker on click. Install and configure it as part of `/toolkits-initial-setup`
  (see that protocol).
- **herdr notifier (macOS):** `dot/herdr-terminal-notifier` — a native toast
  with the herdr icon and click-to-jump (`CLICK_COMMAND: agent focus {pane}`).
  Use `{title}` (terminal_title_stripped = subject), `{workspace}`, `{tab_label}`
  templates.
- **Native `subagent_complete` event:** when available, use it as a worker
  completion signal (besides the inferred `agent wait --until done` state).
- **Focus suppression (opt-in):** `suppressWhenFocused` is **opt-in**. By default
  it is off (always notify). When the user enables it, do not alert when the
  worker is already visible or focused (avoids spam).
- **Avoid duplicates:** when opencode-notifier and herdr coexist, one event alerts
  twice. Configure herdr `[ui.toast] delivery = "terminal"` (in-app toast) or
  turn off its system toast, so only one notifier posts to the desktop.

## Multi-session orchestration (gaps 5–6)

By default, `/subagents-opencode` orchestrates **tabs within one workspace** of
herdr (for example `w9`). When the work crosses into another **named herdr
session**:

- **Nested start prohibition:** herdr forbids starting herdr inside herdr. You
  can change sessions only from a raw shell (outside herdr). Use
  `victor-falcon/herdr-sessionizer` (gist) or `herdr session <list|attach|create|stop|delete>`
  from an external shell.
- **Window naming per session:** when attaching or creating a session, set the
  host window title with OSC 2 (`printf '\033]2;herdr:%s\007' "<session>"`).
  Notification clicks then route to the right window.
- **Multi-session ledger:** record the `session_name` (not only workspace/tab/
  pane) in the ledger. Pane ids are scoped to the server/session.

## Verify worker output

Treat worker output as untrusted until verified. Monitor and verify without
changing focus:

- Read worker tabs read-only (`agent read <name> --source recent-unwrapped --lines 200`).
  Ask the worker for a status summary when the output is unclear.
- Reopen cited files locally to verify high-impact findings. For visual output,
  open delivered images and their references side by side. File counts do not
  prove visual fit.
- Inspect command results, exit status, verified inputs, and evidence paths.
  Reuse reliable evidence for verified inputs. Re-run missing, stale, or
  contradictory verifications. The controller runs uncovered integration
  verifications.
- Review the final diff before accepting any worker patch.
- When a worker edits outside its claim, pause the integration and decide: accept,
  ask for approved cleanup, or override with controller edits.

When `--lines` reveals no more complete answer, the TUI shows an alternate screen
and those rows are gone. Ask the worker to write its full report as Markdown in a
temp dir and reply with the path. Then read the file.

## Retire workers

A delegation ends when the worker is retired. Retiring is three steps — closing
the herdr tab alone is NOT enough (it persists the OpenCode session and dirties
the global session list):

1. **Record the disposition in the canonical ledger** (`progress.md`): status
   `retired`, final disposition (accepted / rejected / superseded / blocked),
   report text, line refs, and command output. Record first, before closing.
2. **Close the herdr tab** — ends the TUI session and its scrollback:

   ```bash
   herdr tab close <tab_id>
   ```

3. **Delete the reviewed worker's OpenCode session**:

   ```bash
   opencode session delete <session_id>
   ```

Files, diffs, and worktrees survive on disk. Keep a worker that reported
available while you review or integrate its result, if follow-ups come. A
worker stays open while it runs, is blocked, or waits for planned integration
follow-ups. It also stays open when its screen shows evidence of an unresolved
failure, or when the user asks to inspect it. Record the reason. The
orchestration completes only when `herdr agent list` shows no live workers from
this controller AND the worker session is gone from `opencode session list`.

## Stopping conditions

Stop and report (do not improvise) when:

- herdr rejects a valid workspace/tab/pane ref, or `herdr status` shows no server
  running.
- a worker TUI rejects the model alias, auth state, working directory, or a boot
  flag. Report the exact block and get approval before degrading the model or
  changing the tool.
- auth blocks the TUI.
- a worker status stays `unknown` while output scrolls, and `agent explain` shows
  no matching rule. Detection is broken, or the pane runs a headless process.
- a plan-mode status line or acceptance menu cannot be verified via `agent read`
  or `pane wait-output`, or a worker plan leaves scope after a re-planning round.
- workers need overlapping edits that the controller cannot safely integrate.
- a task needs herdr verbs that change focus, and the user did not approve them.

## Plan-first delegation (opt-in)

Only when the user activates it (explicit "plan first"/"plan mode" ask, or the
`--plan-mode` flag). The default is direct. When active, read
[`plan-mode.md`](subagents-opencode/plan-mode.md) (the start and acceptance
reference for plan-first with claude/codex) before starting a plan-first worker.

## Capabilities per harness

See [`subagents-harness-capabilities.md`](../subagents-harness-capabilities.md),
a harness-agnostic matrix (subagents, cross-session messaging, worktrees
`.agents/worktrees`, workflows, channels). The worktree convention is
`.agents/worktrees`.

## Model selection

Choose a worker model from the owner ranking before dispatch.

- Sources, in precedence order: `~/.agents/llm-providers.toml`
  (`[models] ranking`, personal) then `config.toml` at the repo root
  (`[models] ranking`, team default).
- Each entry names the serving provider alias and that provider's native
  model id. The first entry that resolves wins. A model served by two
  providers is two entries.
- Resolve credentials by the provider's `api_key_env` name. Never print
  the value.
- Pass the chosen model through the harness configuration or its
  documented model flag. Do not invent a flag.
- If no entry resolves, stop and report. Do not silently fall back to
  another model.
- Validate the model id against the provider catalog at use time:
  upstream ids drift.

### Lookup of the agent stores

- The registry's `[secrets].env_path` names the dotenv that holds the
  secret values (default `~/.agents/secrets.env`, mode 0600). The registry
  itself is non-secret (0644) and never carries a value.
- Resolve through the loader, never by hand:
  `python3 shared/scripts/llm-providers.py show` prints the non-secret view
  (providers, base URLs, ranking); `… run -- <cmd>` exports
  `[secrets].env_path` values plus the `<ALIAS>_BASE_URL` variables into
  `<cmd>`'s environment. Do NOT source, cat, or parse the env file
  directly, and never echo a value.
- Fail-closed: when the registry or its env file is missing, unreadable,
  owned by another user, or not mode 0600, stop and report the exact
  error. Do not guess a provider, model, or path.

### Local OmniRoute gateway (vendorizing OmniRoute)

- The gateway is OpenAI-compatible at `http://127.0.0.1:20128/v1`.
  Declare it as provider alias `omniroute` with
  `api_key_env = "OMNIROUTE_API_KEY"` in `~/.agents/llm-providers.toml`.
- Its API keys are managed in the OmniRoute dashboard, not in the
  registry: the registry only names the variable.
- A standalone worker may target it, for example
  `omniroute/cheaperinference/beam-contributor`. Verified in this
  session: a worker relaunched on that model answered in 5.9s at
  98.8 tok/s.

### opencode harness specifics

- herdr workers MUST start with `--standalone` (private server) plus
  `--auto` and `--prompt`. The opencode TUI has NO `--model` flag: set the
  worker model through the harness configuration (a project
  `opencode.json` in the worker cwd, or the global config).
- `--model, -m` exists only on `opencode run`, a headless path; a herdr
  worker is a TUI started with `--standalone`, so it never uses it.

## References

- superpowers/subagent-driven-development: https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md
- herdr-orchestration (compozy/kb): https://github.com/compozy/kb/tree/main/.agents/skills/herdr-orchestration
- herdr agent guide: https://herdr.dev/agent-guide.md
- herdrm: https://github.com/missuo/herdrm

## Migrated from SKILL.md (SSS remediation)

Patrón agnóstico de subagent-driven development (controlador + implementer + reviewer +
ledger) para el harness OpenCode; **herdr** es el mecanismo para correr los subagents como
workers TUI en procesos independientes. El protocol integra las capacidades de
`herdr-orchestration` (compozy/kb) adaptadas al CLI real `herdr`.

- Preflight: `herdr status`, `herdr integration status` (runtime debe estar `current`),
  `herdr pane current --current`, `herdr agent list`. Instala/actualiza la integración del
  runtime seleccionado (`herdr integration install <runtime>`) si está `outdated`.
- Workers son TUIs (no headless): `herdr agent start <name> --kind <runtime> --pane <id> -- "<subordinate>"`
  tras `herdr tab create … --label "<model>: <slice>" --no-focus`. El subordinate
  inicial va como argv — nunca arrancar bare y mandar la tarea después con
  `agent prompt` (eso crea una sesión top-level, `parent_id null`). Tras el start,
  verificar que el worker quedó subordinado antes de continuar.
- Un implementer por tarea (sin paralelismo salvo worktrees aislados). Contratos
  `subordinate-<task>.md` dentro de `.agents/worktrees/<slug>/`. Tracking con
  `herdr agent wait <name> --until done|blocked --timeout <check-in>` — el timeout
  es un intervalo de verificación (3–5 min), no un deadline.
- Notificación/atención: opencode-notifier / herdr-terminal-notifier (eventos
  `permission|complete|subagent_complete|question|error`, `showSessionTitle: true`,
  `focusOnClick`, `suppressWhenFocused` opt-in; evitar duplicados con el toast de herdr).
- Orquestación multi-sesión: cambio de sesión herdr solo desde shell cruda (nested launch
  prohibido), naming de ventana por OSC 2, y session_name en el ledger.
- Verificación read-only (`agent read`), diff review antes de aceptar. Al retirar:
  registrar la disposición en el ledger canónico, `herdr tab close`, y borrar la
  sesión de OpenCode del worker ya revisado (`opencode session delete <id>`) —
  cerrar solo la tab deja la sesión persistida. Plan-first: opcional, ver
  `../../references/subagents-opencode/plan-mode.md`.
