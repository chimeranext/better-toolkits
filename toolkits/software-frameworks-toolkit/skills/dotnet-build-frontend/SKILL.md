---
name: dotnet-build-frontend
version: 0.1.0
description: >
  Builds a .NET MAUI frontend: pinned SDK and workloads, locked
  restore, dotnet format --verify-no-changes, dotnet build
  -warnaserror per declared target framework, dotnet test, and
  per-target artifact evidence. Use when the user asks to "build the
  MAUI app", "front-end .NET", "compilar la app .NET MAUI", or "build
  dotnet frontend". Store signing/submission is maui-publishing in
  app-gtm-release, not this skill.
---

# dotnet-build-frontend

Read and follow [`references/dotnet-build-frontend/protocol.md`](../../references/dotnet-build-frontend/protocol.md) (protocol SSOT). Scope: build a .NET MAUI frontend under the [COD] csharp record (R1-R5). Apply the [INF] ci-pipeline, environments-promotion, and secrets baselines. Stop when every declared target framework builds with evidence or is declared not built here. Publishing hands off to maui-publishing in app-gtm-release.
