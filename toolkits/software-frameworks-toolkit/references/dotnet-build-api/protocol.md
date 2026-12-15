# dotnet-build-api — protocol

Status: **smoke pendiente declarado.** The authoring environment of
this change has no working .NET SDK (`dotnet` resolves to a snap stub
that cannot install one without elevation; recorded in the change
evidence). No solution was restored, built, or run here. The gates
below are the exact commands a repo with an SDK must pass.

## Scope

Build a .NET HTTP API in a consuming solution until it restores locked,
builds with analyzers as errors, passes format verification and tests,
and answers a local health probe.

Trigger context (macro-plan Fase 6.2, puesto 26): Back-End .NET role
whose body is empty in the source descriptions — scope here is set by
the role title plus the `[COD]` csharp record, not invented features.
API shape (minimal hosting, controllers, project layout) follows the
consuming repo's existing template; this protocol does not choose one.

## Frontier

- In scope: SDK pinning, locked restore, warn-as-error build, format
  verification, tests, local run + health smoke, container shape when
  the repo containerizes.
- Out of scope: cloud deployment and provider architecture (→ no
  provider-prefixed deploy skill exists here; deploy uses the repo's
  IaC under `[INF] iac-terraform-baseline` and review in WAF), frontend
  (→ `dotnet-build-frontend`), store/desktop packaging, generic
  assurance gates beyond the `[COD]` record (→ assurance SSOT).

## Convention records applied

- **[COD]** `shared/references/conventions/language/csharp/README.md`
  — R1 `packages.lock.json` committed, R2
  `dotnet restore --locked-mode`, R3 `dotnet build -warnaserror` with
  Roslyn analyzers on (no `#pragma warning disable` without a recorded
  justification), R4 `.editorconfig` + `dotnet format
  --verify-no-changes`, R5 `dotnet test` (restores normally; a silent
  `--no-restore` that hides restore failures is a defect).
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `ci-pipeline-baseline.md` — primary: CI uses the same pinned SDK
    (`global.json`) as local; dependency cache keyed by lockfile hash;
    identical gate commands locally and in CI.
  - `container-image-baseline.md` — when containerized: single
    canonical `Containerfile`, pinned base by digest (never `latest`),
    restore locked inside the build stage, non-root user, healthcheck
    or health endpoint.
  - `secrets-runtime-baseline.md` — connection strings and keys by
    variable/config *names* only (`appsettings` templates carry no
    values); values injected at runtime, never committed, never in
    image layers; user-secrets used locally stay out of the repo.
  - `observability-baseline.md` — health endpoint with liveness
    separated from readiness, structured logs with correlation id and
    no secrets/PII in attributes.

## Inputs required

- Solution/project files with a `global.json` SDK pin (or the decision
  to add one), `.editorconfig`, and a committed `packages.lock.json`.
- Declared target frameworks of the API project(s) as written in the
  repo — build evidence is owed for those, not for all TFMs.
- Config key names the service needs per environment (names only).

## Procedure

1. **Inspect.** Read the solution, project files, `global.json`, and
   lockfile. Confirm the installed SDK satisfies the pin exactly;
   record any roll-forward as a finding, since local = CI parity
   (`[INF] ci-pipeline-baseline` R2) forbids version drift.
2. **Locked restore.** `dotnet restore --locked-mode` (R1/R2). If no
   `packages.lock.json` exists, generate it deliberately
   (`dotnet restore` with lock enabled per the repo's setup), commit
   it, and say so in the report — do not float past this step.
3. **Format verification.** `dotnet format --verify-no-changes` (R4)
   against the repo `.editorconfig`. Fix formatting by formatting,
   never by weakening the config silently.
4. **Build as errors.** `dotnet build -warnaserror` (R3). Analyzer
   findings are fixed in code; a suppression requires a justification
   at the suppression site and a mention in the report.
5. **Test.** `dotnet test` (R5) with restore active. The suite must
   include a health-endpoint contract check (observable behavior:
   status and payload), mirroring the probe in step 6.
6. **Run and probe.** `dotnet run` the API project locally on its
   declared profile/port; request the health route unauthenticated
   for liveness and any readiness route the repo declares. Capture
   command, status, and body excerpt.
7. **Container shape (only when the repo containerizes).** Build from
   the canonical `Containerfile`: pinned base digest, locked restore
   in the build stage, final stage without SDK/test sources, non-root
   `USER`, no config values baked in (`[INF] container-image-baseline`,
   `secrets-runtime-baseline`).
8. **Hand off.** Report SDK version, lockfile state, gate exits, and
   probe evidence. Deployment is a separate step under the repo's IaC
   and `[INF]` promotion rules; a green local build implies nothing
   about any cloud account.

## Gates

- `dotnet restore --locked-mode` exits 0; `packages.lock.json`
  present and committed.
- `dotnet format --verify-no-changes` exits 0.
- `dotnet build -warnaserror` exits 0.
- `dotnet test` exits 0.
- Health probe returns the declared success status locally.

## Guardrails

- No `--no-restore` in test commands presented as evidence (R5); no
  floating `latest` SDK pin or base image.
- No secret value in `appsettings.json`, user-secrets exports, image
  layers, or logs — names only; a leaked value is rotated per
  `secrets-runtime-baseline`, not just removed.
- Analyzer suppressions without justification are treated as failed
  gates, not style choices.

## Evidence expected from a run

SDK version (`dotnet --info` excerpt), solution/projects and TFMs,
lockfile presence, the four gate commands with exit codes in order,
and the health-probe status/body excerpt. A run performed on a machine
without a real SDK produces none of this and must be reported as
pending.

## Sources

- Macro-plan Fase 6.2, `dotnet-build-api` ← puesto 26 (empty body;
  scope from title + `[COD]` record).
- `[COD]` `shared/references/conventions/language/csharp/README.md` (R1–R5).
- `[INF]` `shared/references/conventions/platform/infrastructure/ci-pipeline-baseline.md`, `container-image-baseline.md`, `secrets-runtime-baseline.md`, `observability-baseline.md`.
