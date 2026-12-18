# node-build-api — protocol

Status: **smoke pendiente declarado.** This change wrote and
reviewed this protocol.
No Node API was scaffolded, built, or run against a consuming repo here.
The change evidence records toolchain presence (`node`, `tsc`) in the
authoring environment.
That presence is not a build of this stack.

## Scope

Build a TypeScript Node HTTP API in a consuming repo.
Stop when it typechecks, tests green, and answers a local health probe.
This skill stops at a runnable artifact with evidence.
Putting it on a cloud provider is `node-deploy-serverless`.

Trigger context (macro-plan Fase 6.2, puesto 1): back-end Node role.
Its body cites Node plus hosted cloud services.
The buildable part of that role lives here.
The deployable part lives in `node-deploy-serverless`.
Provider architecture review lives in `well-architected-frameworks-toolkit`.

## Frontier

- In scope: repo shape for an API service.
  Include strict TypeScript, a pinned runtime, and a lockfile.
  Include local gates, local run + health smoke, and container shape
  when the repo containerizes.
- Out of scope: cloud deployment (→ `node-deploy-serverless`).
  Out of scope: provider Well-Architected review (→ WAF toolkit).
  Out of scope: generic test/security strategy (→ assurance-toolkit
  SSOT).
  This protocol only runs the gates the records declare.
  Out of scope: dev-lifecycle process (→ make-no-mistakes).
- No skill here has a cloud-provider prefix.
  A specific provider target is an input, not a new skill.

## Convention records applied

- **[COD]** `shared/references/conventions/language/typescript/README.md`
  — T1 `tsc --noEmit` clean (`.js` files carry `// @ts-check`).
  T2 `strict: true`.
  T4 eslint + prettier of the pinned flavor.
  T5 prescriptive error messages, or `[SECRECY]` JSDoc where the message
  must stay generic.
  T6 test observable behavior through the native matcher declared in
  the repo (Jest or Chai per the record).
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `ci-pipeline-baseline.md` — primary.
    Local = CI parity.
    Cache dependencies by lockfile hash.
    Job names are verb-type-subject.
  - `container-image-baseline.md` — when the repo ships a container.
    Use a single canonical `Containerfile`.
    Pin the base by digest (never `latest`).
    Install frozen from the lockfile.
    Use a non-root `USER` and a health endpoint.
  - `secrets-runtime-baseline.md` — config by variable *names* only.
    Values are injected at runtime.
    Never commit them and never bake them into an image layer.
  - `observability-baseline.md` — health endpoint split liveness vs
    readiness.
    Structured logs with correlation id.
    No secrets or PII in attributes.

## Inputs required

- Consuming repo path and its declared runtime version
  (`.nvmrc` / `engines`).
  Also the package manager and lockfile (`package-lock.json`,
  `pnpm-lock.yaml`, or `yarn.lock`).
  All pins, none floating.
- Declared test runner and linter/formatter configs already present in
  the repo.
  Alternatively, an explicit decision to add them.
- Config variable names the service needs (names only).
  The runtime environment supplies values at run time.

## Procedure

1. **Inspect before touching.** Read `package.json`, the lockfile, and
   `tsconfig.json`.
   Verify the runtime pin matches the toolchain that will run the gates
   (local = CI parity, `[INF] ci-pipeline-baseline` R2).
   Record any missing pin as a finding.
   Do not silently float it.
2. **Install frozen.** Run `npm ci`, or the repo's frozen equivalent
   (`pnpm install --frozen-lockfile`).
   A resolution that changes the lockfile silently is a defect, not a
   fix.
3. **Typecheck.** Run `npx tsc --noEmit` with `strict: true` in force
   (T1/T2).
   For plain `.js`, require the `// @ts-check` header (T1).
4. **Lint and format gate.** Run the repo's pinned eslint + prettier
   flavor in gate mode (T4).
   Use the same invocation CI will run.
5. **Test.** Run the repo's test command.
   Assertions test observable behavior (status codes, payload contracts),
   not implementation snapshots (T6).
   Error paths exercised must emit prescriptive messages or carry the
   `[SECRECY]` marker (T5).
6. **Run and probe.** Start the service locally on a declared port.
   Request its health route.
   Liveness answers without auth.
   Readiness reflects dependencies.
   Capture command, status, and body excerpt as evidence.
7. **Container shape (only when the repo containerizes).** Build from
   the single canonical `Containerfile`.
   Verify the base is pinned by digest and the install step is frozen
   from the lockfile.
   Verify the final stage runs non-root and no `.env` enters the build
   context (`[INF] container-image-baseline`, `secrets-runtime-baseline`).
8. **Hand off.** Report artifact identity (commit + build output or
   image digest), gate results, and the health-smoke evidence.
   Deployment continues in `node-deploy-serverless`.
   A green local build never implies it.

## Gates

Local gate set (every item must be green before hand-off):

- Frozen install exits 0 without lockfile drift.
- `tsc --noEmit` exits 0 under `strict: true`.
- Lint/format gate exits 0 with the pinned flavor.
- Test suite exits 0.
- Health probe returns the declared success status locally.

CI mirrors these gates under `ci-pipeline-baseline` (same toolchain,
cache keyed by lockfile hash).
Security/SAST families stay with assurance CIS gates.
This protocol runs them only as the repo's CI declares them.
It does not redefine them.

## Guardrails

- No secret value in repo, image layers, logs, or this report.
  Names only (`secrets-runtime-baseline` R1/R4).
  Rotate a secret found in a log. Do not just delete it.
- No dependency version floated to make a gate pass.
  Pin it, commit the lockfile change deliberately, and say so in the
  report.
- T3 from the record: no unescaped backticks inside template literals.
  The typechecker is the gate that catches it.

## Evidence expected from a run

Commit SHA, runtime and package-manager versions, and frozen-install
result.
Also typecheck/lint/test exit codes and health-probe status/body excerpt.
Also the image digest when containerized.
Without these, the verdict is "not verified", however green the terminal
looked.

## Sources

- Macro-plan Fase 6.2, `node-build-api` ← puesto 1.
- `[COD]` `shared/references/conventions/language/typescript/README.md` (T1–T6).
- `[INF]` `shared/references/conventions/platform/infrastructure/ci-pipeline-baseline.md`, `container-image-baseline.md`, `secrets-runtime-baseline.md`, `observability-baseline.md`.
