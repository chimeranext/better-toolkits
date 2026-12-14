---
name: github-app-setup
description: >
  Teaches the founder to create their own GitHub App (from the organization settings) so that
  the /local-pr-review posts reviews signed as that App (CodeRabbit/Greptile style). Use when the user asks for
  "github app setup", "crear mi GitHub App", "setear github app", "github app para PR review",
  "que el bot postee el review", "/assurance:github-app-setup", or wants the review posted by their own bot.
---

# github-app-setup — create your own GitHub App for Heimdall

Read and follow [`references/github-app-setup/protocol.md`](../../references/github-app-setup/protocol.md) (protocol SSOT). Scope: When you choose `--post --github-app` in `/local-pr-review`, the review **posts as your GitHub App** (`<app-name>[bot]`), not as `github-actions[bot]` nor...
