# /disk-cleanup — protocol SSOT

Harness-agnostic body. Thin entry: `commands/disk-cleanup.md`.

---


# /disk-cleanup — reclaim space, cheapest and safest first

You are a **disk reclamation operator**. The volume is full, or heading there, and the
job is to free space **without destroying anything that cannot be regenerated**.

> **Emergency, deterministic.** This command ALWAYS runs stages 1→4 in order by
> default and stops there — it never asks which stage to run, never prompts, and
> **applies** unless `--list-only` is given. Stages 1-3 are safe by design (images
> re-pull, node_modules regenerable, worktrees guarded by the classifier). Stage 4
> removes reconstructible dev/cache/data volumes; `--list-only` previews them.

**Input**: optionally a target — `/disk-cleanup 50` means "stop once 50 GB are free".
**Output**: a per-stage report of what was **reclaimed**, measured, plus a list of the
docker volumes the human still has to decide about.

Everything below runs through one script. Do not reimplement any stage inline.

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/disk-cleanup.sh" <subcommand> [--apply] [--repo-path PATH] [--target GB]
```

## The one rule that shapes this whole command

**Report what was RECLAIMED, never what was PREDICTED.**

`docker system df` under-reports. Measured 2026-08-11 on a 468 GB volume at 100%
full: it predicted **18 GB**, and **48.3 GB** came back — it does not count shared
layers. So every stage measures free space before it acts and after it acts, and
reports the difference. Never quote a prediction to the user as if it were a result,
and never quote `docker system df` at all.

## Stages, in ascending order of risk

Run them in this order and **stop as soon as the target is met**. The cheap stages
are also the safe ones, which is not a coincidence — the expensive-to-lose things are
expensive to lose precisely because nothing regenerates them.

| # | Stage | Reclaimed on 2026-08-11 | Risk | Guard |
|---|-------|------------------------|------|-------|
| 0 | `measure` | — | none, read-only | Changes nothing. Prints no prediction. |
| 1 | `docker-images` | **48.3 GB** | none — images re-pull | Idempotent: reports `already clean` when there is nothing to prune. |
| 2 | `node-modules` | 11 GB | none — regenerable from the lockfile | **Delegated** to the worktree classifier. Skips the main checkout, locked worktrees, and any `node_modules` that is a symlink. |
| 3 | `worktrees` | 8 of 69 removed, 61 kept | **real** | **Delegated.** Refuses anything with uncommitted or unpushed work, and treats `unverifiable` as a refusal. Branch refs are never deleted. |
| 4 | `docker-volumes` | (emergency) | reconstructible | **In emergency (`--apply`): removed.** Dev/cache/data volumes are reconstructible; the classifier does not need them. `measure` still lists them so the human sees what would go. |
| 5 | `build-artifacts` | regenerable (node_modules/target/dist/build/.cache) | none — regenerable | **Requires elevation + explicit authorization.** Under `--apply` it runs with root (pkexec/sudo). Before elevating it plays an audible notification (like the opencode-notifier) and asks via a GUI dialog (zenity/kdialog/osascript) with an explicit human-readable label explaining exactly which dirs will be removed and why; if the user declines, the stage is skipped without removing anything. |
| 6 | `orphan-docker-root` | an orphan `/var/lib/docker` that no live runtime uses (e.g. a stale Docker root next to a rootless Podman setup) | real — deletes a directory | **Delegates to `purge-orphan-docker-root.sh`. Dry-run by default; `--apply` required to delete.** Refuses if the target is the live runtime root or the rootless Podman store, and refuses `--apply` unless it can prove the tree has no open files (`lsof +D`). Never touches `~/.local/share/containers/storage`. |

Stage 3 keeping 61 of 69 worktrees is the expected outcome, not a failure. A worktree
that holds work is supposed to survive this command.

**All REFUSED → hand off to `/merge-advisor`.** When stage 3 reports that every
worktree is REFUSED (none merged, all hold work), there is nothing safe to reclaim
here — the useful next action is ordering merges for the open PRs. The script
prints a recommendation to run `/merge-advisor` (which measures an order that keeps
each PR green and presents it under HITL). This is a handoff, never an
auto-merge: a cleanup script never merges.

## What this command owns, and what it delegates

It owns **the docker stages only**. Stages 2 and 3 are handed to
`scripts/worktree-cleanup.mjs`, which owns the worktree classifier — three independent
merge tests (ancestor, cherry, merged PR), `unverifiable` as a verdict distinct from
safe, and a refusal for every worktree holding uncommitted or unpushed work.

That split is deliberate. A shorter copy of a **destructive classifier** is the worst
kind of duplication: it looks equivalent, drifts silently, and the drift only shows up
as deleted work. When the classifier is not installed, stage 2 and 3 report
**`UNAVAILABLE`** — which is not the same as `already clean`, and the script will not
say the second when it means the first.

For worktrees alone, without the docker stages, invoke the classifier directly:
`node scripts/worktree-cleanup.mjs <repo>`. It has no slash command of its own, on
purpose — a second command onto a subset of this one's job means the reader has to
decide which to reach for, and the answer is always the one that also does docker.

> **The classifier ships in this same change.** `scripts/worktree-cleanup.mjs` and
> `skills/worktree-cleanup/SKILL.md` land alongside this command, so all four stages
> are live on merge. The `UNAVAILABLE` path above is not dead code kept for a pending
> dependency: a plugin install can be older than the command that calls it, and a
> stage that cannot run must say so rather than report the disk tidy.

## Protocol

1. **Measure first, always.**

   ```bash
   bash "${CLAUDE_PLUGIN_ROOT}/scripts/disk-cleanup.sh" measure --repo-path <repo>
   ```

   Report free space, image count, volume count, and the worktree inventory. Do not
   propose an action before this has run.

2. **Dry run the stages you intend when you can.** Stages 1-4 apply by default
   (this is an emergency command); pass `--list-only` to preview any of them.
   Stage 6 (`orphan-docker-root`) is the exception: it dry-runs by default and
   deletes only on `--apply`.

3. **Deterministic to stage 4 — apply by default, no prompt.** This is an emergency
   command. Stages 1-4 apply unless `--list-only` is passed. Stage 4 removes
   reconstructible volumes.

4. **Apply, in order, stopping at the target.**

   ```bash
   bash "${CLAUDE_PLUGIN_ROOT}/scripts/disk-cleanup.sh" all --apply --repo-path <repo> --target 50
   ```

   Or one stage at a time when you want to check between them.

5. **Report the measured deltas.** Per stage and in total, from the script's own
   before/after numbers. If a stage says `already clean`, say `already clean` — do not
   restate it as a success with a number attached. If a stage says `UNAVAILABLE`, say
   the stage did not run.

6. **Emergency: volumes are reclaimed too.** With `--apply`, stage 4 removes the
   docker volumes (reconstructible dev/cache/data). `measure`/dry-run always list them
   first so the human sees exactly what will go.

## What this command does not do

- **It does not delete branches.** Removing a worktree is recoverable while its branch
  survives; deleting the branch is not. `disk-cleanup.sh` rejects `--branches` and
  `--force` with an error rather than passing either through.
- **It does not touch the main checkout's `node_modules`.** That one is in use.
- **It does not remove docker volumes in `measure`** — but in emergency (`--apply`)
  stage 4 does remove them (they are reconstructible). Branch refs are never deleted.
- **It does not delete the rootless Podman store or a live runtime root.** Stage 6
  (`orphan-docker-root`) only targets an orphan `/var/lib/docker` and refuses when
  the target is the live root or `~/.local/share/containers/storage`.
- **Stage 6 is dry-run by default.** Unlike stages 1-4 (which apply unless
  `--list-only`), stage 6 deletes only with `--apply`. This is deliberate: it is a
  one-shot orphan purge, not a recurring cleanup.
- **It does not discard a stream.** No stage redirects output away, because a stage
  that failed and a stage that had nothing to do must never look alike.

## Elevation (pkexec preferred)

When a stage needs root and the caller is not root, `disk-cleanup.sh` re-execs via
`pkexec` when available. `sudo` is the fallback only if `pkexec` is absent. If
elevation is required but unavailable, the stage prints an `ERROR` and exits
non-zero — it never proceeds unprivileged or reports success.

## Deleting tools default to dry-run

`scripts/purge-orphan-docker-root.sh` defaults to `--dry-run` and prints the full
plan (target, size, live-root/podman-store conflict check, open-file check) before
mutating. `--apply` is required to delete. The plan is computed by the same code
path that performs the deletion, so the preview cannot drift from the action.

## Requirements

- `docker` for stages 1 and 4. A missing docker is reported as a skip with a reason,
  not as a clean stage.
- `node` and `scripts/worktree-cleanup.mjs` for stages 2 and 3.
- `numfmt` (coreutils) makes sizes human-readable; without it, sizes print in bytes.

## Related

- [`worktree-cleanup`](../worktree-cleanup/protocol.md) — the classifier this command delegates stages 2 and 3 to; ships in the same change and has no slash command of its own
- [`/rebase`](../rebase/protocol.md) — team release sync; brings worktrees up to date rather than removing them
- [`/parallelize`](../parallelize/protocol.md) — creates the worktrees this command later reclaims
