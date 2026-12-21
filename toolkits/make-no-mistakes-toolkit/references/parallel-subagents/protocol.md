# /parallel-subagents — protocol SSOT

Harness-agnostic orchestrator for parallel subagent-driven development. Inspired by
`superpowers/dispatching-parallel-agents`, Oakheart Lab (orchestrator pattern), and
Claude Code sub-agent best practices.

## Harness detection

```bash
if [ -n "$OPENCODE_..." ] || [ -d "$HOME/.config/opencode" ]; then
    harness=opencode
elif [ -d "$HOME/.claude" ] || command -v claude; then
    harness=claude
else
    harness=opencode   # default; override via $ARGUMENTS
fi
```

- **OpenCode** → `subagents-opencode` (herdr: TUI workers in separate processes).
- **Claude Code** → `subagents-claude` (`.claude/agents`, `ListAgents`/`SendMessage`,
  `--worktree`).
- **Cursor** → the subordinate is generated with Cursor's **native `/create-subagent`**
  command (which produces the subagent Markdown). The companion **`subagents-cursor`**
  skill/protocol documents the gobernance discipline for those subordinates. Provide
  each subordinate the same self-contained prompt contract (scope, file references,
  constraints, success criteria, expected output) as any other harness.

## Pattern (coordinator)

1. **Dependency graph** — before dispatching anything, build the graph. Tasks that
   touch distinct files with no shared state → may run in the same wave. Tasks that
   share files/state → sequential waves with a commit between waves.
2. **Isolation** — one worktree per task:
   `git worktree add .agents/worktrees/<slug> -b <branch> <base>`.
   Block broad staging (`git add -A` / `git add .`) via hook. Commit the baseline
   before dispatch. Prefer **new files** over shared edits.
3. **Parallel dispatch + background** — each independent task is dispatched with
   **background** execution (the coordinator does not block waiting) and an isolated
   context. Prompts are self-contained: scope, file references, constraints, success
   criteria, expected output.
4. **Wave gate** — between waves, run tests; do not advance until green.
5. **Review gate** — after each implementation, a reviewer (spec + diff) checks; if
   there are gaps, a fresh fix agent (completed agents cannot receive messages) applies
   them. Mark complete only after review passes.
6. **Human finishing** — when all verified tasks are done, present the integration
   decision via **`/resolve-open-questions`** (an ask batch with options — merge
   locally / push + PR / keep as-is — plus a recommendation). **Never auto-merge**; the
   decision belongs to the human.

## Key rules

- **Parallel only for independent tasks.** Verify distinct files and no shared state
  before parallelizing.
- **Background** ≠ fire-and-forget without review: the task still passes through the
  review gate and wave gate; only the *coordinator's wait* is non-blocking.
- The coordinator keeps its context for coordination; artifacts are passed as files,
  not pasted into prompts.
- One implementer per task; the implementer does not dispatch subagents.
- The coordinator does not auto-merge; integration is a human decision.
- **Governance applies equally to every subordinate, regardless of harness or how it
  was generated** (including Cursor subagents from `/create-subagent`): the merge
  decision stays human (HITL, no auto-merge), patch-equivalence / review gates apply
  to the produced diff, and clean worktree / worktree-only isolation rules hold.

## Git governance (mandatory)

This protocol is the harness-agnostic home of the Git governance discipline
(covering Cursor and other generic agents). It mirrors what the Better profile
documents and is repeated in the per-harness protocols (`subagents-opencode`,
`subagents-claude`). It applies to every wave and to the final integration.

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
  **WTD** (`worktree-discipline.md`). Each per-harness protocol mirrors this rule.
- References: **NSQ** (`no-squash-merge.md`), **GGT** (`gitflow-trunk.md`),
  **MPH** (`main-protections-hitl.md`), **BrS** (`branching-strategy.md`),
  **WTD** (`worktree-discipline.md`), **BGI**
  (`build-artifacts-gitignore.md`) under `shared/references/engineering-standards/`.

## Wave gate (detail)

Between waves: run the test suite. If it fails, do not advance until green. The commit
between waves ensures the next wave reads the latest state (no stale state).

## Review gate (detail)

```
Implementer → commits → reports done
Reviewer → reads spec + diff → gap report
Fix Agent (if gaps) → receives gap report → patches and recommits
Coordinator → mark complete only after review OK
```

## Stop conditions

Stop and report (do not improvise) when:

- two tasks need overlapping edits that cannot be safely sequenced.
- a worker rejects model/auth/directory.
- a wave does not pass the test gate after a reasonable cap of fix rounds.
- an irreversible operation is required without human approval.

## Formal model (why, in plain language)

This protocol is accompanied by a formal model of the orchestrator (TLA+,
verified with TLC). You do **not** need to read TLA+ to use `/parallel-subagents`.
The model exists to make explicit which risks the orchestrator guards against —
especially the **semantic overlap** between parallel tasks, which Git and tests
cannot see. See [`formal-model.md`](formal-model.md) for the plain-language
explanation (textual vs semantic conflicts, what each invariant means, and when
the model is worth it vs. overkill).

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

## References

- superpowers/dispatching-parallel-agents: https://github.com/obra/superpowers/blob/main/skills/dispatching-parallel-agents/SKILL.md
- superpowers/using-git-worktrees: https://github.com/obra/superpowers/blob/main/skills/using-git-worktrees/SKILL.md
- superpowers/finishing-a-development-branch: https://github.com/obra/superpowers/blob/main/skills/finishing-a-development-branch/SKILL.md
- Oakheart Lab — subagent-driven development: https://blog.oakheartlab.com/p/subagent-driven-development-how-to
- Claude Code sub-agent best practices: https://claudefa.st/blog/guide/agents/sub-agent-best-practices
- Per-harness capabilities: [`subagents-harness-capabilities.md`](../subagents-harness-capabilities.md)

## Migrated from SKILL.md (SSS remediation)

Read and follow [`references/parallel-subagents/protocol.md`](../references/parallel-subagents/protocol.md) (protocol SSOT).
