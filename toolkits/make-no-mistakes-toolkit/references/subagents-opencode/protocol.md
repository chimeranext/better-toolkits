# /subagents-opencode — protocol SSOT

This pattern is **agnostic** subagent-driven development (inspired by
`superpowers/subagent-driven-development`). In the opencode harness, subagents
run as independent **headless** processes (`opencode run --standalone
--model <provider/model>` — the `run` subcommand, explicitly NOT the TUI).
herdr TUI workers are retired for opencode slices; herdr remains the
orchestration surface for surrounding terminal sessions only.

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

Install or update **only** the selected runtime integration — only when a
herdr TUI runtime is actually in play. Headless opencode workers
(`opencode run --standalone --model ...`) need no herdr integration:
`herdr integration install <runtime>` (for example `opencode`, `claude`,
`codex`). When a runtime shows `outdated (vN < vM)`, update it before delegating.
Agent-state detection fails when the integration is outdated. Reuse the preflight
in the same workspace while the daemon and integrations stay unchanged.

## Workers are headless runs, not TUIs

A worker is a one-shot headless run in its isolated worktree:

```bash
opencode run --standalone --auto --model <provider/model> "<subordinate>"
```

Both flags belong to `opencode run` — explicitly NOT the TUI. The opencode
TUI accepts `--standalone` but has NO `--model` flag (verified on v2.6.7:
`opencode --standalone --model ...` errors with `Unrecognized flag: --model`).
Never pass `--model` to the TUI or to `herdr agent start`. `--standalone`
runs a private server per worker, so workers never share the controller's
background service.

Why headless: the model must be selectable per worker (see Model
selection), native subagents may be disabled in the controller harness,
and a run ends with its output and exit status — no persistent TUI
session to track or retire. The trade-off: no live screen and no prompts
into a running worker. Follow-ups are new runs on the same session id
(see Follow-ups). herdr TUI workers are retired for opencode slices.

## Start workers

One worker = one headless run in one isolated worktree. Each launch
needs:

- **session title** — `<model>: <slice>`, for example `opus: fix loops`.
- **model** — resolved per Model selection, passed as `--model`.

```bash
cd <worker-worktree>
opencode run --standalone --auto \
  --model <provider/model> --title "<model>: <slice>" \
  "<subordinate>"
```

The subordinate is the run message (positional argument), passed at
launch — never start a bare session and send the task afterwards. Record
in the ledger: worktree path, session title, session id (printed by the
run; also listed by `opencode session list`), model, and start time. A
non-zero exit means the run failed; read its output before retrying.
Retry = a corrected subordinate in a new run, never a follow-up into a
bare session.

**Verify the worker session before continuing.** After launch, confirm
via `opencode session list` that a new session with the launch title
exists for the worker worktree directory. If the run continued an
unrelated session, retire it (`opencode session delete <session_id>`)
and restart with a fresh title and subordinate message.

## Follow-ups are new runs

A run ends when the worker answers. Continue the same session for
follow-ups instead of prompting a live TUI:

```bash
cd <worker-worktree>
opencode run --standalone --auto --model <provider/model> \
  --session <session_id> "<follow-up prompt>"
```

Without `--session`, a new run starts fresh and loses the worker's
context — that is only correct for a genuinely new attempt. Record the
session id in the ledger at launch; follow-ups depend on it.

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
worktree via plain git, and launch its run with that worktree as cwd:

```bash
git worktree add .agents/worktrees/<slug> -b <slug> <base-ref>
```

The run's cwd IS the isolation boundary — headless workers have no tab
or pane to pin them to a checkout. This monorepo convention puts
worktrees in `.agents/worktrees/<slug>`.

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

- The subordinate is a physical file in that worktree. Pass its text (or a
  prompt naming its path) as the `opencode run` message at launch.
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

Orchestrations are long. A headless run is tracked by its process, not
by screen state. Launch long runs in the background, then block on the
process at **verification intervals of 3–5 min** (by slice weight)
instead of polling output:

```bash
cd <worker-worktree>
opencode run --standalone --auto --model <provider/model> \
  --title "<model>: <slice>" "<subordinate>" > <log-path> 2>&1 &
run_pid=$!
# check-in: wait on the process; on timeout, read the log tail and wait again
wait $run_pid; echo exit=$?
```

The timeout is the verification interval, never a deadline. On expiry,
read the log tail (`tail -n 120 <log-path>`) and re-enter the wait.
Iterate until the process exits, the worker reports a question in its
output, or a stop condition applies. A non-zero exit is a failed run:
read the full output before any retry.

Keep a compact ledger in task or handoff notes. It records:

- controller identity
- session title, role, model, session id
- worktree path
- goal and start time
- status (starting, planning, plan-review, plan-accepted, running, blocked,
  reported, verified, retired)
- claimed files
- reported commands and results
- controller verification
- final disposition (accepted, rejected, superseded, blocked)

Announce milestones without stealing focus:

```bash
herdr notification show "Workers done" --body "2/2 verified" --sound done
```

## Notification / attention (gaps 1–4)

The worker process exit is the source of truth, but the human needs **alerts** when a worker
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
  completion signal (besides the worker process exit and exit status).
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

- Read the run output and log read-only. Ask the worker for a status
  summary (a follow-up run on the same `--session`) when the output is unclear.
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

When the captured output is incomplete (truncated, buffered, or lost),
ask the worker to write its full report as Markdown at a durable
evidence path inside its worktree and reply with the path. Then read
the file.

## Retire workers

A delegation ends when the worker is retired. Headless workers have no
tab to close; retiring is two steps — deleting the session alone skips
the evidence record:

1. **Record the disposition in the canonical ledger** (`progress.md`): status
   `retired`, final disposition (accepted / rejected / superseded / blocked),
   report text, line refs, and command output. Record first, before deleting.
2. **Delete the reviewed worker's OpenCode session**:

   ```bash
   opencode session delete <session_id>
   ```

Files, diffs, and worktrees survive on disk. Keep a worker session until
you review or integrate its result, if follow-ups come. A session stays
while the run is in flight, the worker is blocked, or planned
integration follow-ups remain. It also stays when the output shows
evidence of an unresolved failure, or when the user asks to inspect it.
Record the reason. The orchestration completes only when every worker
session from this controller is gone from `opencode session list`.

## Stopping conditions

Stop and report (do not improvise) when:

- `opencode run` rejects a flag, the model alias, or the worktree cwd, or the
  private `--standalone` server fails to start. Report the exact block and get
  approval before degrading the model or changing the tool.
- auth blocks the run (provider credential missing or rejected — e.g. a local
  gateway is up but holds no active credential for the provider).
- the run produces no output and does not exit (hung process or deadlocked
  private server). Inspect the log and the process before killing it.
- a plan-mode status line or acceptance menu cannot be verified in the run
  output, or a worker plan leaves scope after a re-planning round.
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
- Pass the chosen model with `opencode run --model <provider/model>`
  (headless `run` flag only — the TUI has no `--model` flag). Do not
  invent a flag.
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
- A headless worker may target it with
  `opencode run --standalone --model omniroute/<provider>/<model>`, for
  example `omniroute/cheaperinference/beam-contributor`. Verified
  historically: a worker relaunched on that model answered in 5.9s at
  98.8 tok/s. Re-verify at use time: the gateway must be running and the
  upstream provider must hold active credentials in the dashboard.

### opencode harness specifics

- Workers run headless via `opencode run`: `--standalone` (private
  server), `--auto`, and `--model <provider/model>` together on the
  `run` subcommand — explicitly NOT TUI flags. The opencode TUI accepts
  `--standalone` but rejects `--model` (verified on v2.6.7:
  `Unrecognized flag: --model`). Never pass `--model` to the TUI or to
  `herdr agent start`, and do not set the worker model through a project
  or global `opencode.json` for headless workers — the `run --model`
  flag is the single source at launch.

## References

- superpowers/subagent-driven-development: https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md
- herdr-orchestration (compozy/kb): https://github.com/compozy/kb/tree/main/.agents/skills/herdr-orchestration
- herdr agent guide: https://herdr.dev/agent-guide.md
- herdrm: https://github.com/missuo/herdrm

## Migrated from SKILL.md (SSS remediation)

Patrón agnóstico de subagent-driven development (controlador + implementer + reviewer +
ledger) para el harness OpenCode; los subagents corren como workers **headless**
independientes: `opencode run --standalone --auto --model <provider/model> "<subordinate>"`
(flags de `run`, explícitamente NO de la TUI — la TUI no tiene `--model`).

- Preflight: `herdr status`, `herdr integration status` (runtime debe estar `current`),
  `herdr pane current --current`, `herdr agent list`. Instala/actualiza la integración del
  runtime seleccionado (`herdr integration install <runtime>`) si está `outdated`.
- Workers son runs headless (no TUIs): `opencode run --standalone --auto
  --model <provider/model> --title "<model>: <slice>" "<subordinate>"` desde el
  worktree aislado. `--standalone` + `--model` son flags de `run`, nunca de la
  TUI (la TUI rechaza `--model`). El subordinate va como mensaje del run al
  lanzar — nunca sesión bare + follow-up. Registrar el session id en el ledger;
  los follow-ups continúan con `--session <id>`.
- Un implementer por tarea (sin paralelismo salvo worktrees aislados). Contratos
  `subordinate-<task>.md` dentro de `.agents/worktrees/<slug>/`. Tracking por
  proceso: el exit del run es el estado terminal; los timeouts de espera son
  intervalos de verificación (3–5 min), no deadlines.
- Notificación/atención: opencode-notifier / herdr-terminal-notifier (eventos
  `permission|complete|subagent_complete|question|error`, `showSessionTitle: true`,
  `focusOnClick`, `suppressWhenFocused` opt-in; evitar duplicados con el toast de herdr).
- Orquestación multi-sesión: cambio de sesión herdr solo desde shell cruda (nested launch
  prohibido), naming de ventana por OSC 2, y session_name en el ledger.
- Verificación read-only sobre el output/log del run, diff review antes de
  aceptar. Al retirar: registrar la disposición en el ledger canónico y borrar
  la sesión de OpenCode del worker ya revisado (`opencode session delete <id>`).
  Plan-first: opcional, ver
  `../../references/subagents-opencode/plan-mode.md`.
