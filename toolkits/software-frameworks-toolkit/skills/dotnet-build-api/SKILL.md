---
name: dotnet-build-api
version: 0.1.0
description: >
  Builds a .NET HTTP API: pinned SDK (global.json), packages.lock.json
  with dotnet restore --locked-mode, dotnet format
  --verify-no-changes, dotnet build -warnaserror with Roslyn analyzers,
  dotnet test, local run and health probe, container shape when the
  repo containerizes. Use when the user asks to "build a .NET API",
  "backend ASP.NET", "construir la API en .NET", or "compilar el
  backend C#". The MAUI frontend is dotnet-build-frontend.
---

# dotnet-build-api

Read and follow [`references/dotnet-build-api/protocol.md`](../../references/dotnet-build-api/protocol.md) (protocol SSOT). Scope: build a .NET HTTP API under the [COD] csharp record (R1-R5). Apply the [INF] ci-pipeline, container-image, secrets, and observability baselines. Stop when locked restore, format verify, warn-as-error build, and tests pass. Then verify a local health probe answer. Deployment stays with the repo IaC and WAF review.
