# /subagents-cursor — protocol SSOT

Agnostic **subagent-driven development** pattern for the **Cursor** harness,
using Cursor's native agents. It is the peer of `/subagents-opencode` (herdr)
and `/subagents-claude` (Claude Code) for the Cursor harness.

> **Cursor note:** in Cursor the subordinate is generated with the native
> **`/create-subagent` command**; this protocol is the resulting subordinate.
> Use `/create-subagent` to scaffold the agent (project `.cursor/agents/*.md`
> or user `~/.cursor/agents/*.md`), then run the pattern below.

## Pattern (coordinator)

1. **Dispatch a fresh implementer per task** — isolated context; build only what
   it needs (it does not inherit the session).
2. After each task, **task review**: spec compliance + code quality (never skip
   it; the implementer's self-review does not replace it).
3. **Fix loop** if review finds findings (cap of rounds; if it does not converge,
   **Ruling** and move on). Use a **fresh fix agent** — completed subagents
   cannot receive follow-up messages, so the fix is a new dispatch with the gap
   report.
4. **Final review** of the whole branch once all tasks are done.
5. **Ledger** (`progress.md`) as a recovery map — survives compaction; record every
   `Ruling`.

## Key rules

- One implementer per task; do **not** dispatch implementers in parallel over the
  same files (conflicts).
- The implementer does **not** dispatch subagents (neither helpers nor reviewer).
- The coordinator runs all tasks without pausing to ask; it only stops for:
  irreversible/destructive operations, sensitive security actions, or external
  effects (merge/push to a shared branch/publish).
- The coordinator keeps its context for coordination; artifacts are passed as files,
  not pasted into prompts.

## Subagents (Cursor)

Cursor subagents are Markdown files with YAML frontmatter in `.cursor/agents/*.md`
(project) or `~/.cursor/agents/*.md` (user). In Cursor, spawn the subordinate with
the native **`/create-subagent`** command; this protocol is the subordinate it
generates.

```yaml
---
name: implementer
description: Implements a task with isolated context.
tools: Read, Edit, Bash, Grep, Glob
model: inherit
---
```

- The coordinator invokes subagents with **high-quality invocations**: specific scope,
  file references, constraints, and explicit success criteria. A subagent cannot
  pause to ask questions, so the first invocation must carry everything it needs.
- `model: inherit` keeps the parent model; a cheaper model may be set per agent.

## Cross-session messaging

To coordinate findings between sessions (for example, the reviewer passing gaps to the
fix agent, or a worker reporting to another):

- Use Cursor's **Composer** / agent chat to pass context between sessions/agents.
- In the coordinator+implementer pattern, the coordinator orchestrates; workers report
  to the coordinator, not to each other (unless explicitly needed).

## Worktree isolation

Each task that edits files must run in an isolated worktree:

```bash
git worktree add .agents/worktrees/<slug> -b <branch> <base-ref>
```

- The canonical convention is `.agents/worktrees/<slug>` (per AGENTS.md).
- Block broad staging (`git add -A` / `git add .`) via hook.
- Commit before dispatch; commit between handoffs so the next worker reads the latest
  state.
- Prefer **new files** over shared edits when possible.

## Git governance (mandatory)

The coordinator owns git-state mutations and applies the same discipline the
Better profile documents. Pushes and merges are coordinator plus HITL; the rules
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
- References: **NSQ** (`no-squash-merge.md`), **GGT** (`gitflow-trunk.md`),
  **MPH** (`main-protections-hitl.md`), **BrS** (`branching-strategy.md`),
  **WTD** (`worktree-discipline.md`) under `shared/references/engineering-standards/`.

## Verification

- Treat the worker's output as untrusted until verified (Jidoka).
- Review the final diff before accepting any worker patch.
- The coordinator runs integration checks not covered by the worker.
- The **reviewer** reads spec + diff and emits a gap report; a fresh fix agent applies
  it.

## Retire workers

A delegation ends with the worker retired. For Cursor subagents, close/retire the
worker's session when recording the disposition (accepted, rejected, superseded,
blocked). Files, diffs, and worktrees survive on disk.

## Stop conditions

Stop and report (do not improvise) when:

- a subagent rejects the model, auth state, or working directory.
- auth blocks the session.
- a worker's status is ambiguous and cannot be confirmed.
- workers need overlapping edits the coordinator cannot safely integrate.
- an irreversible operation is required without human approval.

## Plan-first delegation (opt-in)

Only when the user enables it ("plan first"/"plan mode"). The default is direct.

## Per-harness capabilities

See [`subagents-harness-capabilities.md`](../subagents-harness-capabilities.md) — a
harness-agnostic matrix. The worktree convention is `.agents/worktrees`.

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

- Cursor subagents: https://cursor.com/docs/agent (`.cursor/agents`, `/create-subagent`)
- Cursor composer / cross-session: https://cursor.com/docs/composer
- Worktrees: https://git-scm.com/docs/git-worktree
- superpowers/subagent-driven-development: https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md

## Migrated from SKILL.md (SSS remediation)

Read and follow [`references/subagents-cursor/protocol.md`](../references/subagents-cursor/protocol.md) (protocol SSOT).

In Cursor, the subordinate is generated with the native **`/create-subagent`
command**; this protocol is the resulting subordinate contract.
