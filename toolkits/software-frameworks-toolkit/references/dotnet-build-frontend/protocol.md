# dotnet-build-frontend — protocol

Status: **smoke pendiente declarado.** The authoring environment of
this change has no working .NET SDK (see `dotnet-build-api` status and
the change evidence). No MAUI workload was restored, built, or run
here, and no store artifact is claimed.

## Scope

Build a .NET MAUI frontend application in a consuming solution until
it restores locked, builds for every target framework the repo
declares, passes format verification and tests, and produces the
per-target build artifacts as evidence. Publishing those artifacts is
a different skill's job (see Frontier).

Trigger context (macro-plan Fase 6.2, puesto 27): Front-End .NET role
(.NET MAUI). The `[COD]` csharp record governs all projects in the
solution, including workload-dependent ones; nothing in this protocol
relaxes it for mobile targets.

## Frontier

- In scope: workload restore pinning, locked restore, format/build/
  test gates, per-target-framework build evidence, environment config
  by variable names.
- Out of scope: store submission, signing operations, and platform
  publishing procedures — SSOT is `maui-publishing` in
  app-gtm-release-toolkit (plus `cicd-setup` for CI). This protocol
  hands that skill a green build with evidence; it does not duplicate
  publishing steps. Backend APIs the app calls belong to
  `dotnet-build-api` / `node-build-api` and may be running or stubbed
  by the consuming repo's own fixtures — say which, never imply.
- No provider-prefixed skill is created or implied here.

## Convention records applied

- **[COD]** `shared/references/conventions/language/csharp/README.md`
  — R1 committed `packages.lock.json`, R2 `dotnet restore
  --locked-mode`, R3 `dotnet build -warnaserror` (analyzers on;
  suppressions justified in place), R4 `.editorconfig` +
  `dotnet format --verify-no-changes`, R5 `dotnet test` with restore
  active. Workload packs are dependencies too: pin them (manifest /
  workload version) so a build is reproducible instead of inheriting
  whatever the machine happens to have.
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `ci-pipeline-baseline.md` — primary: same pinned SDK and workload
    versions locally and in CI; NuGet cache keyed by lockfile hash;
    identical gate commands in both places; a target that builds only
    on one machine is a pin defect, not a success.
  - `environments-promotion.md` — dev/staging/prod variants are builds
    of the same commit/version differing by injected config only; the
    variant promoted is the artifact that was built and evidenced,
    never rebuilt "equivalently" per environment.
  - `secrets-runtime-baseline.md` — endpoint keys and tokens by
    *name* in config templates; values come from the CI secret store
    or runtime injection per environment; signing keys/certificates
    never enter the repo and their handling stays with
    `maui-publishing`; nothing secret in committed config or logs.

## Inputs required

- Solution with `global.json` SDK pin (.NET MAUI workload declared),
  `.editorconfig`, committed `packages.lock.json`, and the exact list
  of target frameworks in the app project.
- Declared environments and their config variable names.
- Toolchain reality per target (workloads installed? platform SDKs?)
  — or an explicit declaration that a target cannot build here.

## Procedure

1. **Inspect.** Read the solution, app project TFMs, `global.json`,
   workload manifests, and lockfile. Verify the installed SDK and
   workloads satisfy the pins; record drift as a finding.
2. **Restore workloads, then packages, locked.** Install/restore the
   declared workloads at their pinned versions, then
   `dotnet restore --locked-mode` (R1/R2). Generate and commit a
   missing lockfile deliberately, and report having done so.
3. **Format verification.** `dotnet format --verify-no-changes` (R4)
   over the solution, including XAML-adjacent code files the command
   covers; do not hand-relax `.editorconfig` to pass.
4. **Build per declared target.** `dotnet build -warnaserror` (R3)
   for the solution, then per-TFM artifact evidence for the app
   project. A target whose platform SDK is absent here is reported
   "not built in this environment" with the missing prerequisite
   named — not silently dropped from the target list.
5. **Test.** `dotnet test` (R5) with restore active, over the test
   projects the solution declares. Note which tests are
   platform-independent; device/emulator-only tests are named as not
   run unless a runtime actually executed them.
6. **Environment variants.** Build or configure each declared variant
   from the same commit, injecting only that environment's config
   names. Confirm no secret value sits in committed config
   (`secrets-runtime-baseline` R1) and that variant artifacts are
   distinguishable by version/identity, not by source forks.
7. **Hand off to publishing.** Deliver: commit, SDK/workload versions,
   gate exits, per-target artifact paths (and hashes when tooling
   emits them), variant list. Store signing/submission continues in
   `maui-publishing`; this protocol's green build authorizes nothing
   by itself beyond "buildable with evidence".

## Gates

- Locked restore exits 0 with workloads pinned.
- `dotnet format --verify-no-changes` exits 0.
- `dotnet build -warnaserror` exits 0 for the solution; per-TFM app
  artifacts produced or their absence declared per target.
- `dotnet test` exits 0 (device-only tests declared, not assumed).

## Guardrails

- No unpinned workload/SDK drift between local evidence and CI.
- No signing material, keys, or endpoint secrets committed or printed
  in build logs presented as evidence; a leak rotates per
  `secrets-runtime-baseline`.
- No per-environment source edits: environment is injected config
  (`environments-promotion` R4 at the app-variant level).
- No publishing claim from a build claim.

## Evidence expected from a run

`dotnet --info` excerpt (SDK + workloads), TFM list, lockfile state,
the gate commands in order with exit codes, per-target artifact
identity or declared absence, and the variant list. Without a real
SDK none of this exists and the smoke stays pending.

## Sources

- Macro-plan Fase 6.2, `dotnet-build-frontend` ← puesto 27 (.NET MAUI).
- `[COD]` `shared/references/conventions/language/csharp/README.md` (R1–R5).
- `[INF]` `shared/references/conventions/platform/infrastructure/ci-pipeline-baseline.md`, `environments-promotion.md`, `secrets-runtime-baseline.md`.
- Publishing SSOT (pointer only): `toolkits/app-gtm-release-toolkit/skills/maui-publishing/SKILL.md`.
