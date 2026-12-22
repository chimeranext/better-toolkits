# dotnet-build-frontend — protocol

Status: **smoke pendiente declarado.** This change has no working .NET SDK.
See `dotnet-build-api` status and the change evidence.
No MAUI workload was restored, built, or run here.
No store artifact is claimed.

## Scope

Build a .NET MAUI frontend application in a consuming solution.
Stop when it restores locked and builds for every declared target framework.
It must also pass format verification and tests.
Produce the per-target build artifacts as evidence.
Publishing those artifacts is a different skill's job (see Frontier).

Trigger context (macro-plan Fase 6.2, puesto 27): Front-End .NET role
(.NET MAUI).
The `[COD]` csharp record governs all projects in the solution.
That includes workload-dependent projects.
Nothing in this protocol relaxes it for mobile targets.

## Frontier

- In scope: workload restore pinning, locked restore, format/build/
  test gates, per-target-framework build evidence, and environment
  config by variable names.
- Out of scope: store submission, signing operations, and platform
  publishing procedures.
  SSOT is `maui-publishing` in app-gtm-release-toolkit (plus `cicd-setup`
  for CI).
  This protocol hands that skill a green build with evidence.
  It does not duplicate publishing steps.
- Backend APIs the app calls belong to `dotnet-build-api` /
  `node-build-api`.
  The consuming repo's own fixtures may stub or run them.
  Say which, never imply.
- No provider-prefixed skill is created or implied here.

## Convention records applied

- **[COD]** `shared/references/conventions/language/csharp/README.md`
  — R1 committed `packages.lock.json`.
  R2 `dotnet restore --locked-mode`.
  R3 `dotnet build -warnaserror`, analyzers on, suppressions justified in
  place.
  R4 `.editorconfig` + `dotnet format --verify-no-changes`.
  R5 `dotnet test` with restore active.
  Workload packs are dependencies too.
  Pin them (manifest / workload version) for a reproducible build.
  Do not inherit whatever the machine happens to have.
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `ci-pipeline-baseline.md` — primary.
    Use the same pinned SDK and workload versions locally and in CI.
    Key the NuGet cache by lockfile hash.
    Use identical gate commands in both places.
    A target that builds only on one machine is a pin defect, not a
    success.
  - `environments-promotion.md` — dev/staging/prod variants are builds
    of the same commit/version.
    They differ by injected config only.
    Promote the artifact that was built and evidenced.
    Never rebuild "equivalently" per environment.
  - `secrets-runtime-baseline.md` — endpoint keys and tokens by *name*
    in config templates.
    Values come from the CI secret store or runtime injection per
    environment.
    Signing keys/certificates never enter the repo.
    Their handling stays with `maui-publishing`.
    Nothing secret in committed config or logs.

## Inputs required

- Solution with a `global.json` SDK pin (.NET MAUI workload declared),
  `.editorconfig`, committed `packages.lock.json`, and the exact list of
  target frameworks in the app project.
- Declared environments and their config variable names.
- Toolchain reality per target (workloads installed? platform SDKs?).
  Alternatively, an explicit declaration that a target cannot build here.

## Procedure

1. **Inspect.** Read the solution, app project TFMs, `global.json`,
   workload manifests, and lockfile.
   Verify the installed SDK and workloads satisfy the pins.
   Record drift as a finding.
2. **Restore workloads, then packages, locked.** Install or restore the
   declared workloads at their pinned versions.
   Then run `dotnet restore --locked-mode` (R1/R2).
   Generate and commit a missing lockfile deliberately.
   Report that you did so.
3. **Format verification.** Run `dotnet format --verify-no-changes` (R4)
   over the solution.
   Include the XAML-adjacent code files the command covers.
   Do not hand-relax `.editorconfig` to pass.
4. **Build per declared target.** Run `dotnet build -warnaserror` (R3)
   for the solution.
   Then collect per-TFM artifact evidence for the app project.
   A target whose platform SDK is absent here is reported
   "not built in this environment".
   Name the missing prerequisite.
   Do not silently drop the target from the list.
5. **Test.** Run `dotnet test` (R5) with restore active over the test
   projects the solution declares.
   Note which tests are platform-independent.
   Name device/emulator-only tests as not run unless a runtime executed
   them.
6. **Environment variants.** Build or configure each declared variant
   from the same commit.
   Inject only that environment's config names.
   Verify no secret value sits in committed config
   (`secrets-runtime-baseline` R1).
   Variant artifacts must differ by version/identity, not by source
   forks.
7. **Hand off to publishing.** Deliver the commit, SDK/workload versions,
   gate exits, per-target artifact paths, and variant list.
   Include hashes when tooling emits them.
   Store signing/submission continues in `maui-publishing`.
   This protocol's green build authorizes only "buildable with evidence".

## Gates

- Locked restore exits 0 with workloads pinned.
- `dotnet format --verify-no-changes` exits 0.
- `dotnet build -warnaserror` exits 0 for the solution.
  Per-TFM app artifacts are produced, or their absence is declared per
  target.
- `dotnet test` exits 0.
  Device-only tests are declared, not assumed.

## Guardrails

- No unpinned workload/SDK drift between local evidence and CI.
- No signing material, keys, or endpoint secrets committed or printed in
  build logs presented as evidence.
  A leak rotates per `secrets-runtime-baseline`.
- No per-environment source edits.
  Environment is injected config (`environments-promotion` R4 at the
  app-variant level).
- No publishing claim from a build claim.

## Evidence expected from a run

A `dotnet --info` excerpt (SDK + workloads), TFM list, and lockfile state.
Also the gate commands in order with exit codes.
Also per-target artifact identity or declared absence, and the variant
list.
Without a real SDK none of this exists.
The smoke stays pending.

## Sources

- Macro-plan Fase 6.2, `dotnet-build-frontend` ← puesto 27 (.NET MAUI).
- `[COD]` `shared/references/conventions/language/csharp/README.md` (R1–R5).
- `[INF]` `shared/references/conventions/platform/infrastructure/ci-pipeline-baseline.md`, `environments-promotion.md`, `secrets-runtime-baseline.md`.
- Publishing SSOT (pointer only): `toolkits/app-gtm-release-toolkit/skills/maui-publishing/SKILL.md`.
