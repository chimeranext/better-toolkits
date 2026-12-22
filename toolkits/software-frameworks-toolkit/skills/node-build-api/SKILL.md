---
name: node-build-api
version: 0.1.0
description: >
  Builds a TypeScript Node HTTP API in a consuming repo: strict
  typecheck (tsc --noEmit), pinned eslint/prettier, tests, frozen
  install from the lockfile, local run and health probe, and container
  shape when the repo containerizes. Use when the user asks to "build a
  Node API", "Node backend with TypeScript", "construir una API en
  Node", or "levantar un servicio Node tipado". Deploying that API is
  node-deploy-serverless; provider architecture review belongs to WAF.
---

# node-build-api

Read and follow [`references/node-build-api/protocol.md`](../../references/node-build-api/protocol.md) (protocol SSOT). Scope: build a TypeScript Node HTTP API under the [COD] typescript record and the [INF] ci, container, secrets, and observability baselines. Stop when it typechecks, tests green, and answers a local health probe. Deployment continues in `node-deploy-serverless`. This skill alone claims no executed deployment.
