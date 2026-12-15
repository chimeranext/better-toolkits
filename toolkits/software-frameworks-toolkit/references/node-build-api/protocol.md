# node-build-api — protocol

Status: **smoke pendiente declarado.** This protocol was written and
artifact-validated in this change; no Node API was scaffolded, built, or
run against a consuming repo here. Toolchain presence in the authoring
environment (`node`, `tsc`) is recorded in the change evidence, which is
not a build of this stack.

## Scope

Build a TypeScript Node HTTP API in a consuming repo until it typechecks,
tests green, and answers a local health probe. This skill stops at a
runnable artifact with evidence; putting it on a cloud provider is
`node-deploy-serverless`.

Trigger context (macro-plan Fase 6.2, puesto 1): back-end Node role
whose body cites Node plus hosted cloud services; the buildable part of
that role lives here, the deployable part in `node-deploy-serverless`,
and provider architecture review in `well-architected-frameworks-toolkit`.

## Frontier

- In scope: repo shape for an API service (strict TypeScript, pinned
  runtime, lockfile), local gates, local run + health smoke, container
  shape when the repo containerizes.
- Out of scope: cloud deployment (→ `node-deploy-serverless`), provider
  Well-Architected review (→ WAF toolkit), generic test/security
  strategy (→ assurance-toolkit SSOT; this protocol only runs the gates
  the records declare), dev-lifecycle process (→ make-no-mistakes).
- No skill here is prefixed by a cloud provider. If the repo targets a
  specific provider, that fact is an input, not a new skill.

## Convention records applied

- **[COD]** `shared/references/conventions/language/typescript/README.md`
  — T1 `tsc --noEmit` clean (`.js` files carry `// @ts-check`), T2
  `strict: true`, T4 eslint + prettier of the pinned flavor, T5
  prescriptive error messages (or `[SECRECY]` JSDoc where the message
  must stay generic), T6 check observable behavior through the native
  matcher declared in the repo (Jest or Chai per the record).
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `ci-pipeline-baseline.md` — primary: local = CI parity, dependencies
    cached by lockfile hash, job names verb-type-subject.
  - `container-image-baseline.md` — when the repo ships a container:
    single canonical `Containerfile`, base pinned by digest (never
    `latest`), frozen install from the lockfile, non-root `USER`, health.
  - `secrets-runtime-baseline.md` — config by variable *names* only;
    values injected at runtime, never committed, never baked into an
    image layer.
  - `observability-baseline.md` — health endpoint split liveness vs
    readiness, structured logs with correlation id, no secrets or PII
    in attributes.

## Inputs required

- Consuming repo path and its declared runtime version (`.nvmrc` /
  `engines`), package manager, and lockfile (`package-lock.json`,
  `pnpm-lock.yaml`, or `yarn.lock`) — all pinned, none floating.
- Declared test runner and linter/formatter configs already present in
  the repo, or an explicit decision to add them.
- Config variable names the service needs (names only; values supplied
  by the runtime environment at run time).

## Procedure

1. **Inspect before touching.** Read `package.json`, the lockfile, and
   `tsconfig.json`. Confirm the runtime pin matches the toolchain that
   will run the gates (local = CI parity, `[INF] ci-pipeline-baseline`
   R2). Record any missing pin as a finding, do not silently float it.
2. **Install frozen.** `npm ci` (or the repo's frozen equivalent:
   `pnpm install --frozen-lockfile`). A resolution that changes the
   lockfile silently is a defect, not a fix.
3. **Typecheck.** `npx tsc --noEmit` with `strict: true` in force
   (T1/T2). For plain `.js`, require the `// @ts-check` header (T1).
4. **Lint and format-check.** Run the repo's pinned eslint + prettier
   flavor in check mode (T4) — the same invocation CI will run.
5. **Test.** Run the repo's test command. Assertions check observable
   behavior (status codes, payload contracts), not implementation
   snapshots (T6). Error paths exercised must emit prescriptive
   messages or carry the `[SECRECY]` marker (T5).
6. **Run and probe.** Start the service locally on a declared port and
   request its health route. Liveness answers without auth; readiness
   reflects dependencies. Capture command, status, and body excerpt as
   evidence.
7. **Container shape (only when the repo containerizes).** Build from
   the single canonical `Containerfile`; confirm the base is pinned by
   digest, the install step is frozen from the lockfile, the final
   stage runs non-root, and no `.env` enters the build context
   (`[INF] container-image-baseline`, `secrets-runtime-baseline`).
8. **Hand off.** Report artifact identity (commit + build output or
   image digest), gate results, and the health-smoke evidence.
   Deployment continues in `node-deploy-serverless`; it is never
   implied by a green local build.

## Gates

Local gate set (every item must be green before hand-off):

- Frozen install exits 0 without lockfile drift.
- `tsc --noEmit` exits 0 under `strict: true`.
- Lint/format check exits 0 with the pinned flavor.
- Test suite exits 0.
- Health probe returns the declared success status locally.

CI mirrors these gates under `ci-pipeline-baseline` (same toolchain,
cache keyed by lockfile hash). Security/SAST families stay with
assurance CIS gates; this protocol runs them only as the repo's CI
declares them, it does not redefine them.

## Guardrails

- No secret value in repo, image layers, logs, or this report — names
  only (`secrets-runtime-baseline` R1/R4). A secret found in a log is
  rotated, not just deleted.
- No dependency version floated to make a gate pass: pin it, commit the
  lockfile change deliberately, and say so in the report.
- T3 from the record: no unescaped backticks inside template literals;
  the typechecker is the gate that catches it.

## Evidence expected from a run

Commit SHA, runtime and package-manager versions, frozen-install
result, typecheck/lint/test exit codes, health-probe status and body
excerpt, and (when containerized) the image digest. Without these, the
verdict is "not verified", however green the terminal looked.

## Sources

- Macro-plan Fase 6.2, `node-build-api` ← puesto 1.
- `[COD]` `shared/references/conventions/language/typescript/README.md` (T1–T6).
- `[INF]` `shared/references/conventions/platform/infrastructure/ci-pipeline-baseline.md`, `container-image-baseline.md`, `secrets-runtime-baseline.md`, `observability-baseline.md`.
