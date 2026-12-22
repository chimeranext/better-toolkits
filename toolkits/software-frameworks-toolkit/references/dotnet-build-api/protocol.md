# dotnet-build-api — protocol

Status: **smoke pendiente declarado.** This change has no working .NET SDK.
`dotnet` resolves to a snap stub that cannot install one without elevation.
The change evidence records this. No solution was restored, built, or run
here. The gates below are the exact commands a repo with an SDK must pass.

## Scope

Build a .NET HTTP API in a consuming solution.
Stop when it restores locked, builds with analyzers as errors, passes format
verification and tests, and answers a local health probe.

Trigger context (macro-plan Fase 6.2, puesto 26): Back-End .NET role.
Its body is empty in the source descriptions.
Scope here comes from the role title plus the `[COD]` csharp record.
Concrete features are not invented.
API shape (minimal hosting, controllers, project layout) follows the
consuming repo's existing template.
This protocol does not choose one.

## Frontier

- In scope: SDK pinning, locked restore, warn-as-error build, format
  verification, tests, local run + health smoke, container shape when
  the repo containerizes.
- Out of scope: cloud deployment and provider architecture.
  No provider-prefixed deploy skill exists here.
  Deploy uses the repo's IaC under `[INF] iac-terraform-baseline` and
  review in WAF.
- Out of scope: frontend (→ `dotnet-build-frontend`), store/desktop
  packaging, and generic assurance gates beyond the `[COD]` record
  (→ assurance SSOT).

## Convention records applied

- **[COD]** `shared/references/conventions/language/csharp/README.md`
  — R1 `packages.lock.json` committed.
  R2 `dotnet restore --locked-mode`.
  R3 `dotnet build -warnaserror` with Roslyn analyzers on.
  No `#pragma warning disable` without a recorded justification.
  R4 `.editorconfig` + `dotnet format --verify-no-changes`.
  R5 `dotnet test`.
  Test commands restore normally.
  A silent `--no-restore` that hides restore failures is a defect.
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `ci-pipeline-baseline.md` — primary.
    CI uses the same pinned SDK (`global.json`) as local.
    The dependency cache uses the lockfile hash as key.
    Gate commands are identical locally and in CI.
  - `container-image-baseline.md` — when containerized.
    Use a single canonical `Containerfile`.
    Pin the base by digest (never `latest`).
    Restore locked inside the build stage.
    Run as a non-root user.
    Provide a healthcheck or health endpoint.
  - `secrets-runtime-baseline.md` — connection strings and keys by
    variable/config *names* only.
    `appsettings` templates carry no values.
    Values are injected at runtime.
    Never commit them and never put them in image layers.
    Local user-secrets stay out of the repo.
  - `observability-baseline.md` — health endpoint with liveness
    separated from readiness.
    Structured logs with correlation id.
    No secrets/PII in attributes.

## Inputs required

- Solution/project files with a `global.json` SDK pin (or the decision
  to add one), `.editorconfig`, and a committed `packages.lock.json`.
- Declared target frameworks of the API project(s) as written in the
  repo.
  Build evidence is owed for those, not for all TFMs.
- Config key names the service needs per environment (names only).

## Procedure

1. **Inspect.** Read the solution, project files, `global.json`, and
   lockfile.
   Verify the installed SDK satisfies the pin exactly.
   Record any roll-forward as a finding.
   Local = CI parity (`[INF] ci-pipeline-baseline` R2) forbids version
   drift.
2. **Locked restore.** `dotnet restore --locked-mode` (R1/R2).
   If no `packages.lock.json` exists, generate it deliberately.
   Use `dotnet restore` with lock enabled per the repo's setup.
   Commit it and say so in the report.
   Do not float past this step.
3. **Format verification.** `dotnet format --verify-no-changes` (R4)
   against the repo `.editorconfig`.
   Fix formatting by formatting.
   Never weaken the config silently.
4. **Build as errors.** `dotnet build -warnaserror` (R3).
   Fix analyzer findings in code.
   A suppression requires a justification at the suppression site.
   Mention the suppression in the report.
5. **Test.** `dotnet test` (R5) with restore active.
   The suite must include a health-endpoint contract test.
   That test observes status and payload.
   It mirrors the probe in step 6.
6. **Run and probe.** Run the API project locally with `dotnet run` on its
   declared profile/port.
   Request the health route unauthenticated for liveness.
   Request any readiness route the repo declares.
   Capture command, status, and body excerpt.
7. **Container shape (only when the repo containerizes).** Build from
   the canonical `Containerfile`.
   Verify the base digest, locked restore in the build stage, and no
   SDK/test sources in the final stage.
   Verify a non-root `USER` and no config values baked in
   (`[INF] container-image-baseline`, `secrets-runtime-baseline`).
8. **Hand off.** Report SDK version, lockfile state, gate exits, and
   probe evidence.
   Deployment is a separate step under the repo's IaC and `[INF]`
   promotion rules.
   A green local build implies nothing about any cloud account.

## Gates

- `dotnet restore --locked-mode` exits 0.
  `packages.lock.json` is present and committed.
- `dotnet format --verify-no-changes` exits 0.
- `dotnet build -warnaserror` exits 0.
- `dotnet test` exits 0.
- Health probe returns the declared success status locally.

## Guardrails

- No `--no-restore` in test commands presented as evidence (R5).
  No floating `latest` SDK pin or base image.
- No secret value in `appsettings.json`, user-secrets exports, image
  layers, or logs.
  Names only.
  A leaked value is rotated per `secrets-runtime-baseline`, not just
  removed.
- Analyzer suppressions without justification are failed gates, not style
  choices.

## Evidence expected from a run

SDK version (`dotnet --info` excerpt), solution/projects and TFMs,
lockfile presence, and the four gate commands in order with exit codes.
Also the health-probe status/body excerpt.
A run on a machine without a real SDK produces none of this.
Report it as pending.

## Sources

- Macro-plan Fase 6.2, `dotnet-build-api` ← puesto 26.
  The body is empty. Scope comes from title + `[COD]` record.
- `[COD]` `shared/references/conventions/language/csharp/README.md` (R1–R5).
- `[INF]` `shared/references/conventions/platform/infrastructure/ci-pipeline-baseline.md`, `container-image-baseline.md`, `secrets-runtime-baseline.md`, `observability-baseline.md`.
