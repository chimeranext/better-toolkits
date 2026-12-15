# reactnative-build-app — protocol

Status: **smoke pendiente declarado.** No app was scaffolded, bundled,
or run on a simulator/emulator/device in this change. JavaScript-side
gates are declared exactly; a native build or on-device run counts only
when its evidence section is produced by a real run.

## Scope

Build a React Native application written in TypeScript until the JS
side typechecks and tests green, the JS bundle is produced, and each
declared native target either builds or is explicitly reported as not
built in this environment.

Trigger context (macro-plan Fase 6.2, puesto 17): React Native role
(body in English, RN + Scrum). Store submission and release-train
operation are not in this skill; see Frontier.

## Frontier

- In scope: pinned JS toolchain, frozen install, TypeScript/lint/test
  gates, JS bundle production, native build attempts per target the
  repo declares, environment-scoped config by variable names.
- Out of scope: store submission and release signing operations
  (→ `cicd-setup` / app-gtm-release-toolkit SSOT), CI platform setup
  beyond invoking the repo's declared pipeline, backend services the
  app calls (→ `node-build-api` / WAF), design-system component work
  (→ the consuming repo's design system skills).
- No cloud-provider-prefixed skill is created or implied here.

## Convention records applied

- **[COD]** `shared/references/conventions/language/typescript/README.md`
  — T1 `tsc --noEmit` clean across app and test code (`.js` files with
  `// @ts-check`), T2 `strict: true`, T4 pinned eslint + prettier, T5
  prescriptive user-facing and developer error messages (no dead-end
  "invalid config" text; generic auth messages only under `[SECRECY]`),
  T6 behavior assertions through the repo's native matcher (Jest
  `expect().toEqual` family per the record).
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `ci-pipeline-baseline.md` — primary: the same pinned Node/runtime
    and lockfile-frozen install locally and in CI; dependency cache
    keyed by lockfile hash; job names verb-type-subject.
  - `environments-promotion.md` — dev/staging/prod app variants come
    from the same commit and version; config differs by environment,
    code does not; a variant change is a new build of the same commit,
    never a source edit per environment.
  - `secrets-runtime-baseline.md` — API keys and tokens for native
    builds live in the CI secret store or the platform secret manager,
    injected at build time by name; no secret value in repo, in the JS
    bundle, or in committed native config. Native signing material
    follows the same rule and belongs to the publishing SSOT.

## Inputs required

- App repo with pinned Node version, package manager, and lockfile.
- Declared native targets (platforms and variants) the repo actually
  ships — build evidence is owed per declared target, not per every
  platform that exists.
- Declared environments and their config variable *names* (API base
  URL names, feature-flag names; no values).
- Toolchain availability per target (Android SDK, Xcode where
  applicable) or an explicit statement that the target's build is out
  of this environment.

## Procedure

1. **Inspect.** Read `package.json`, the lockfile, tsconfig, and the
   native project folders. Confirm the pinned Node/runtime matches
   what will run the gates; record floating versions as findings.
2. **Frozen install.** `npm ci` / `pnpm install --frozen-lockfile`
   (repo's declared manager). No silent lockfile drift.
3. **Typecheck and lint.** `npx tsc --noEmit` under `strict: true`
   (T1/T2), then the pinned eslint + prettier check (T4) over app and
   test sources.
4. **Test.** Run the Jest (or declared) suite. Cover at least the
   startup path and one failure path; failure text follows T5.
5. **Produce the JS bundle.** Run the repo's declared bundle/export
   command for the target environment shape. Record bundle identity
   (commit + version + hash when the tooling emits one) — this is the
   artifact later promoted unchanged across environments.
6. **Build native targets that are declared and possible here.** Per
   target: record toolchain versions, run the declared build command,
   and keep the resulting artifact path/size as evidence. A missing
   SDK (e.g. no Xcode on Linux) ends that target as "not built here",
   stated plainly — never converted into a claimed success.
7. **Environment variants.** Produce each declared variant from the
   same commit by injecting only that environment's config names.
   Verify no secret value leaked into the bundle or committed config
   (`secrets-runtime-baseline` R1/R4): grep the bundle for the secret
   *names'* value patterns is impossible without values, so verify by
   construction — config keys present, values absent from repo diff.
8. **Hand off.** Report per-target evidence: built artifact or
   declared-not-built, bundle identity, gate exits. On-device or
   simulator launch is a separate, named step: run it only when a
   runtime is actually available and record its output; otherwise it
   stays pending in the report.

## Gates

- Frozen install exits 0 without drift; `tsc --noEmit` exits 0 under
  strict; lint/format check exits 0; test suite exits 0.
- JS bundle produced from the gated commit, identity recorded.
- Every declared native target: artifact produced, or the absence
  declared with the missing prerequisite named.

## Guardrails

- No secret (store keys, signing material, tokens) in repo or bundle;
  a leaked secret is rotated per `secrets-runtime-baseline`, not
  merely removed.
- No per-environment source forks: environment is config, code is one
  (`environments-promotion` R4).
- No claim of a device run, store build, or release from a JS-only
  green run.

## Evidence expected from a run

Node/package-manager versions, frozen-install result, gate exit codes,
bundle identity, per-target build results or declared absences, and
variant list with their config names. Native artifacts identified by
path and size or hash when available.

## Sources

- Macro-plan Fase 6.2, `reactnative-build-app` ← puesto 17.
- `[COD]` `shared/references/conventions/language/typescript/README.md` (T1–T6).
- `[INF]` `shared/references/conventions/platform/infrastructure/ci-pipeline-baseline.md`, `environments-promotion.md`, `secrets-runtime-baseline.md`.
