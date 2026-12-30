---
name: review-open-prs
description: >
  Cross-references open PRs across all repos in the current org with Linear issues,
  checks Greptile review scores, forces mergeable calculation, and generates an
  actionable report with merge/rebase/fix recommendations. Use when the user asks
  "show me open PRs", "what PRs need attention", "review PRs", "check Greptile scores",
  "what's ready to merge", or wants a comprehensive PR status overview.
  Do NOT trigger for: creating PRs, code review, or single PR inspection.
---

# Review Open PRs — Linear + GitHub Cross-Reference

Read and follow [`references/review-open-prs/protocol.md`](../../references/review-open-prs/protocol.md) (protocol SSOT). Scope: Execute the following steps to generate a comprehensive review of open PRs and their associated Linear issues.
