---
name: reactnative-build-app
version: 0.1.0
description: >
  Builds a React Native (TypeScript) app: frozen install, strict
  tsc --noEmit, pinned lint/format, Jest behavior tests, JS bundle
  production, and per-target native build evidence for every platform
  the repo declares (or a declared not-built absence). Use when the
  user asks to "build the React Native app", "compilar la app", "build
  RN", or "generar el bundle". Store submission belongs to app-gtm
  (cicd-setup), not to this skill.
---

# reactnative-build-app

Read and follow [`references/reactnative-build-app/protocol.md`](../../references/reactnative-build-app/protocol.md) (protocol SSOT). Scope: build a TypeScript React Native app under the [COD] typescript record. Apply the [INF] ci-pipeline, environments-promotion, and secrets baselines. Stop when the JS bundle is produced from the gated commit. Each declared native target must build with evidence or be declared not built in this environment.
