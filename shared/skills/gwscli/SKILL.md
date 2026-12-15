---
name: gwscli
description: "Provides top-level guidance for the Google Workspace CLI (gwscli): authentication, safety in headless environments, and general utilities. Use when the user needs to log in, verify the CLI version, or handle general execution safety with gwscli."
---

# gwscli — thin entry

Read and follow [`shared/references/gwscli/protocol.md`](../../references/gwscli/protocol.md) (protocol SSOT).

Binary: official `gwscli` on PATH (verify with `gwscli version`). Never run `auth login`/`auth setup` in scripts or background jobs; confirm writes and deletes with the user first.
