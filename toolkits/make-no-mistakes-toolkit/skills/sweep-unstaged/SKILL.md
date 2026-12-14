---
name: sweep-unstaged
description: Validate ground truth across every git worktree — nothing uncommitted, unpushed, or excluded from a ready-to-review/mergeable PR. Read-only audit (never merges, pushes, or opens PRs). Use before a draft PR push, before /opsx-sync, before /sweep-pending-opsx, or before a release cut. Pairs with /sweep-pending-opsx.
allowed-tools: Bash
license: MIT
compatibility: Requires git; optional gh for PR coverage checks.
metadata:
  author: chimeranext
  version: "0.1"
---

# /sweep-unstaged

Read and follow [`references/sweep-unstaged/protocol.md`](../references/sweep-unstaged/protocol.md) (protocol SSOT).

Engine: `toolkits/make-no-mistakes-toolkit/scripts/sweep-unstaged.sh` (POSIX) or `toolkits/make-no-mistakes-toolkit/scripts/sweep-unstaged.ps1` (Windows). Exit 0 = CLEAN. Exit 1 = DIRTY (report names the failing predicates).

$ARGUMENTS may include `--json`.
