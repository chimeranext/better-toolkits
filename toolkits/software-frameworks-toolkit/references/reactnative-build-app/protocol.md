# reactnative-build-app — protocol

Status: **smoke pendiente declarado.** This change scaffolded no app.
It bundled no app and ran none on a simulator, emulator, or device.
JavaScript-side gates are declared exactly.
A native build or on-device run counts only when a real run produces its
evidence section.

## Scope

Build a React Native application written in TypeScript.
Stop when the JS side typechecks and tests green.
Also stop when the JS bundle is produced.
Each declared native target either builds or is explicitly reported as not
built in this environment.

Trigger context (macro-plan Fase 6.2, puesto 17): React Native role.
The body is in English and covers RN + Scrum.
Store submission and release-train operation are not in this skill.
See Frontier.

## Frontier

- In scope: pinned JS toolchain, frozen install, TypeScript/lint/test
  gates, JS bundle production, and native build attempts per declared
  target.
  Also environment-scoped config by variable names.
- Out of scope: store submission and release signing operations
  (→ `cicd-setup` / app-gtm-release-toolkit SSOT).
  Out of scope: CI platform setup beyond invoking the repo's declared
  pipeline.
  Out of scope: backend services the app calls (→ `node-build-api` / WAF).
  Out of scope: design-system component work (→ the consuming repo's
  design system skills).
- No cloud-provider-prefixed skill is created or implied here.

## Convention records applied

- **[COD]** `shared/references/conventions/language/typescript/README.md`
  — T1 `tsc --noEmit` clean across app and test code.
  `.js` files with `// @ts-check` apply.
  T2 `strict: true`.
  T4 pinned eslint + prettier.
  T5 prescriptive user-facing and developer error messages.
  No dead-end "invalid config" text.
  Generic auth messages only under `[SECRECY]`.
  T6 behavior assertions through the repo's native matcher.
  That is the Jest `expect().toEqual` family per the record.
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `ci-pipeline-baseline.md` — primary.
    Use the same pinned Node/runtime and lockfile-frozen install locally
    and in CI.
    Key the dependency cache by lockfile hash.
    Job names are verb-type-subject.
  - `environments-promotion.md` — dev/staging/prod app variants come
    from the same commit and version.
    Config differs by environment.
    Code does not.
    A variant change is a new build of the same commit.
    Never edit source per environment.
  - `secrets-runtime-baseline.md` — API keys and tokens for native
    builds live in the CI secret store or the platform secret manager.
    Inject them at build time by name.
    No secret value in repo, in the JS bundle, or in committed native
    config.
    Native signing material follows the same rule.
    It belongs to the publishing SSOT.

## Inputs required

- App repo with pinned Node version, package manager, and lockfile.
- Declared native targets (platforms and variants) the repo actually
  ships.
  Build evidence is owed per declared target, not per every platform
  that exists.
- Declared environments and their config variable *names* (API base URL
  names, feature-flag names).
  No values.
- Toolchain availability per target (Android SDK, Xcode where
  applicable).
  Alternatively, an explicit statement that the target's build is out
  of this environment.

## Procedure

1. **Inspect.** Read `package.json`, the lockfile, tsconfig, and the
   native project folders.
   Verify the pinned Node/runtime matches what will run the gates.
   Record floating versions as findings.
2. **Frozen install.** Run `npm ci` or `pnpm install --frozen-lockfile`
   with the repo's declared manager.
   No silent lockfile drift.
3. **Typecheck and lint.** Run `npx tsc --noEmit` under `strict: true`
   (T1/T2).
   Then run the pinned eslint + prettier gate (T4) over app and test
   sources.
4. **Test.** Run the Jest (or declared) suite.
   Cover at least the startup path and one failure path.
   Failure text follows T5.
5. **Produce the JS bundle.** Run the repo's declared bundle/export
   command for the target environment shape.
   Record bundle identity (commit + version + hash when tooling emits
   one).
   This is the artifact later promoted unchanged across environments.
6. **Build native targets that are declared and possible here.** For each
   target, record toolchain versions and run the declared build command.
   Keep the resulting artifact path/size as evidence.
   A missing SDK (e.g. no Xcode on Linux) ends that target as "not built
   here".
   State that plainly.
   Never convert it into a claimed success.
7. **Environment variants.** Produce each declared variant from the same
   commit.
   Inject only that environment's config names.
   Verify no secret value leaked into the bundle or committed config
   (`secrets-runtime-baseline` R1/R4).
   A grep for secret values is impossible without the values.
   So verify by construction: config keys present, values absent from the
   repo diff.
8. **Hand off.** Report per-target evidence: built artifact or
   declared-not-built, bundle identity, and gate exits.
   On-device or simulator launch is a separate, named step.
   Run it only when a runtime is available and record its output.
   Otherwise it stays pending in the report.

## Gates

- Frozen install exits 0 without drift.
- `tsc --noEmit` exits 0 under strict.
- Lint/format gate exits 0.
- Test suite exits 0.
- JS bundle produced from the gated commit, identity recorded.
- Every declared native target: artifact produced, or absence declared
  with the missing prerequisite named.

## Guardrails

- No secret (store keys, signing material, tokens) in repo or bundle.
  A leaked secret is rotated per `secrets-runtime-baseline`, not merely
  removed.
- No per-environment source forks.
  Environment is config, code is one (`environments-promotion` R4).
- No claim of a device run, store build, or release from a JS-only
  green run.

## Evidence expected from a run

Node/package-manager versions, frozen-install result, gate exit codes,
and bundle identity.
Also per-target build results or declared absences, and the variant list
with their config names.
Native artifacts are identified by path and size or hash when available.

## Sources

- Macro-plan Fase 6.2, `reactnative-build-app` ← puesto 17.
- `[COD]` `shared/references/conventions/language/typescript/README.md` (T1–T6).
- `[INF]` `shared/references/conventions/platform/infrastructure/ci-pipeline-baseline.md`, `environments-promotion.md`, `secrets-runtime-baseline.md`.
