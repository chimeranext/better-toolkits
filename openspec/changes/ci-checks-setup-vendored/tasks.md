# Tasks — `ci-checks-setup` (vendored CI checks)

## Catalog & naming

- [ ] Define the canonical 10-phase catalog (table in `design.md`) and persist it
      as a machine-readable reference (e.g. `shared/references/ci/ci-checks.yml`).
- [ ] Enforce the `verb-type-subject` naming convention; add a linter/validator
      that rejects check names not matching `^(check|test|scan|audit|build|verify|validate|enforce|deploy|publish|sync|guard|maintain|review|notify)-[a-z0-9]+-[a-z0-9]+$`.

## Fix current defects

- [ ] Split `skillspector.yml`'s `scan` job into `scan-security`, `verify-sbom`,
      `audit-dependencies`, `scan-static` (each a named job).
- [ ] Rename `skills-catalog-check.yml`'s job from `check` to
      `check-skills-catalog`.
- [ ] De-duplicate trigger sets so a PR head does not produce duplicate
      check-runs (single trigger + `concurrency`/`cancel-in-progress`, or
      `pull_request`-only where applicable).

## `/ci-checks` command family

- [ ] Scaffold `/ci-checks-setup` (`commands/ci-checks-setup.md` + `references/ci-checks-setup/protocol.md`).
- [ ] Implement setup phase walk 1→10 with an interactive opt-in prompt per phase
      (core always included; only confirmed opt-in checks added).
- [ ] Emit the resulting workflow set / manifest in phase order.
- [ ] Scaffold `/ci-checks-verify` (diagnose a named failing check → cause + actionables).
- [ ] Scaffold `/ci-checks-audit` (compare actual workflows vs catalog → gap report).
- [ ] Extend `references/ready-to-review-mergeable/protocol.md` with the
      CI-check awareness section (route failing checks through `/ci-checks-verify`;
      optional `/ci-checks-audit` before tagging remote bots).
- [ ] Wire all three skills into the toolkit `package.json` skills catalog.

## Vendoring (startup-agnostic)

- [ ] Port the core (default-on) checks from the upstream catalogs into the repo
      under `verb-type-subject` names.
- [ ] Catalog the opt-in checks as parameterized, DSL-style templates (not
      shipped enabled).
- [ ] Keep all generated artifacts vendor-neutral (no client/org/product names).

## Docs

- [ ] Add a one-page reference of the 10 phases + invocation order.
- [ ] Update `apprentice`/onboarding notes to point apprentices at
      `/ci-checks-setup`.

## Testing

- [ ] BDD spec coverage for `/ci-checks-setup` (SC-4 scenarios).
- [ ] Validator unit tests for the naming regex.
- [ ] Dogfood: run `/ci-checks-setup` on this repo and review the emitted set.
