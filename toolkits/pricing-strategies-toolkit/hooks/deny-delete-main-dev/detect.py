#!/usr/bin/env python3
"""Shared detector: keep main and dev undeletable.

Denies shell commands that would delete (or force-rewrite) the long-lived
branches main/dev of a repository, and merges of a PR whose head is main/dev
(delete_branch_on_merge deletes the head after the merge).

Covered forms:
  git push --delete/-d <remote> main|dev
  git push <remote> :main|:dev|:refs/heads/main|:refs/heads/dev
  git push <remote> +main|+dev              (force refspec)
  git push --force <remote> main|dev       (force push)
  git push --mirror|--all|--prune <remote> (can delete refs wholesale)
  gh api -X DELETE .../git/refs/heads/main|dev
  gh pr merge N                           (N head == main|dev, or unknown)

Anything the parser cannot decide is denied (fail-closed). Quoted mentions
(`echo "git push --delete main"`) are stripped before matching unless the
command delegates to an executor (eval / xargs / sh -c), mirroring the
no-squash detector.

Exit codes when run as CLI:
  0 - allow
  2 - deny (print reason to stderr)
"""
from __future__ import annotations

import argparse
import json
import re
import shlex
import subprocess
import sys

LONG_LIVED = ("main", "dev")

REASON = (
    "main and dev are long-lived branches: never delete, force-push, or merge "
    "them as a PR head (delete_branch_on_merge deletes the head after merge). "
    "Use a temporary branch as the PR head. SSOT: "
    "shared/hooks/deny-delete-main-dev/README.md"
)

EXECUTOR = re.compile(r"(^|[^A-Za-z0-9_-])(eval|xargs|(ba|z|k)?sh\s+-c)")


def strip_quoted_spans(s: str) -> str:
    """Remove single/double-quoted spans (mention != flag), honouring escapes."""
    out: list[str] = []
    q = ""
    i = 0
    n = len(s)
    while i < n:
        c = s[i]
        if not q:
            if c in "'\"":
                q = c
            elif c == "\\" and i + 1 < n:
                out.append(c)
                out.append(s[i + 1])
                i += 2
                continue
            else:
                out.append(c)
        else:
            if c == "\\" and q == '"' and i + 1 < n:
                i += 1
            elif c == q:
                q = ""
        i += 1
    return "".join(out)


def scan_text(command: str) -> str:
    if EXECUTOR.search(command):
        return command
    return strip_quoted_spans(command)


def split_statements(command: str) -> list[str]:
    """Split on shell operators and unwrap subshell bodies."""
    parts = re.split(r"\|\||&&|;|\n|\|&|\|", command)
    for body in re.findall(r"\$\((.*?)\)", command, flags=re.S):
        parts.extend(split_statements(body))
    for body in re.findall(r"`(.*?)`", command, flags=re.S):
        parts.extend(split_statements(body))
    return [p.strip() for p in parts if p.strip()]


def tokens(statement: str) -> list[str] | None:
    try:
        return shlex.split(statement, posix=True)
    except ValueError:
        return None


def ref_is_long_lived(ref: str) -> bool:
    r = ref.strip().lstrip("+")
    if r.startswith("refs/heads/"):
        r = r[len("refs/heads/"):]
    return r in LONG_LIVED


def check_git_push(args: list[str]) -> bool:
    """True when the push can delete or force-rewrite main/dev."""
    delete = False
    force = False
    blanket = False
    positionals: list[str] = []
    for a in args:
        if a in ("--delete", "-d"):
            delete = True
        elif a in ("--force", "-f") or a.startswith("--force-with-lease"):
            force = True
        elif a in ("--mirror", "--all", "--prune"):
            blanket = True
        elif a.startswith("-"):
            continue
        else:
            positionals.append(a)
    if blanket:
        return True
    refs = positionals[1:]  # the first positional is the remote
    for ref in refs:
        forced = force or ref.startswith("+")
        r = ref.lstrip("+")
        if delete:
            if ref_is_long_lived(r):
                return True
            continue
        if ":" in r:
            src, dst = r.split(":", 1)
            if dst and ref_is_long_lived(dst) and (forced or src != dst):
                return True
        elif ref_is_long_lived(r) and forced:
            return True
    return False


def check_gh_api(toks: list[str]) -> bool:
    text = " ".join(toks)
    if not re.search(r"git/refs/heads/(main|dev)\b", text):
        return False
    return bool(re.search(r"(?i)(?:-X\s*DELETE|--method[=\s]+DELETE|\bDELETE\b)", text))


def gh_head_branch(pr: str) -> str | None:
    try:
        proc = subprocess.run(
            ["gh", "pr", "view", pr, "--json", "headRefName"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=20,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    if proc.returncode != 0:
        return None
    try:
        return json.loads(proc.stdout).get("headRefName") or ""
    except json.JSONDecodeError:
        return None


def check_gh_pr_merge(toks: list[str]) -> bool:
    i = toks.index("merge")
    nums = [t for t in toks[i + 1:] if t.isdigit()]
    if not nums:
        return True  # current-branch merge: head unknown -> fail closed
    head = gh_head_branch(nums[0])
    if head is None:
        return True  # cannot verify -> fail closed
    return head in LONG_LIVED


def deny_reason(command: str, _depth: int = 0) -> str | None:
    if not command or not command.strip():
        return None
    scan = scan_text(command)
    for stmt in split_statements(scan):
        toks = tokens(stmt)
        if toks is None:
            if re.search(r"\b(push|gh)\b", stmt):
                return REASON
            continue
        # Executor payloads: `sh -c "git push ..."` keeps the inner command as
        # one token, so inspect tokens that still contain spaces.
        if _depth < 3:
            for t in toks:
                if " " in t and deny_reason(t, _depth + 1):
                    return REASON
        if "git" in toks and "push" in toks:
            if check_git_push(toks[toks.index("push") + 1:]):
                return REASON
        if "gh" in toks:
            if "api" in toks and check_gh_api(toks):
                return REASON
            if "pr" in toks and "merge" in toks and check_gh_pr_merge(toks):
                return REASON
    return None


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--command", "-c", help="Command string to check")
    p.add_argument(
        "--stdin-command",
        action="store_true",
        help="Read raw command text from stdin",
    )
    args = p.parse_args(argv)

    if args.command is not None:
        cmd = args.command
    elif args.stdin_command:
        cmd = sys.stdin.read()
    else:
        p.error("provide --command or --stdin-command")
        return 2

    reason = deny_reason(cmd)
    if reason:
        print(f"BLOCKED: {reason}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
