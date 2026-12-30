---
description: "Emergency disk reclamation — deterministic; applies stages 1-4 by default (docker images, worktree node_modules, worktrees via classifier, reconstructible docker volumes) without prompting; --list-only previews. Stage 6 (orphan-docker-root) is dry-run by default and deletes only with --apply. Reports measured before/after, never predictions. Optional target GB as $ARGUMENTS."
priority: 80
---

# /disk-cleanup

Read and follow [`references/disk-cleanup/protocol.md`](../references/disk-cleanup/protocol.md) (protocol SSOT).

`$ARGUMENTS` unchanged from the upstream protocol (optional target GB).

## New in this change

- **Stage 6 — `orphan-docker-root`** purges a stale `/var/lib/docker` that no live runtime uses (common alongside rootless Podman, where the live root is `~/.local/share/containers/storage`). It **delegates** to `scripts/purge-orphan-docker-root.sh` and is **dry-run by default**; `--apply` is required to delete. It refuses when the target is the live root or the Podman store, and refuses `--apply` unless it proves the tree has no open files.
- **pkexec preferred** for elevation (with a loud ERROR if elevation is unavailable, never a silent unprivileged run).
- **Deleting tools default to dry-run** (`purge-orphan-docker-root.sh`); the plan is computed by the same code path that deletes, so the preview cannot drift.