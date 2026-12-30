# webflow-build-site — protocol

Status: **smoke pendiente declarado.** This change accessed no Webflow
workspace, site, or publish action.
This protocol is the procedure a real workspace requires.
Until a real run produces its evidence section, no site build or publish
is claimed anywhere.

## Scope

Build and publish a site in Webflow.
Inventory what exists and build on staging first.
Keep custom code under the language record that covers it.
Verify pages and forms.
Publish to production only behind a human gate.
Keep a rollback snapshot to return to.

Trigger context (macro-plan Fase 6.2, puesto 29): Webflow role.
Its body adds HTML/CSS/JS.
Webflow is a visual builder plus hosted publishing, not a language with
its own record.
See the `[COD]` section for exactly what is and is not covered.

## Frontier

- In scope: site inventory, staging-first construction, custom
  HTML/CSS/JS governance, page/form verification, publish gate,
  rollback snapshot.
- Out of scope: CMS-driven content operations at scale, e-commerce
  configuration, and custom backend/API development
  (→ `node-build-api` / `dotnet-build-api`).
  Out of scope: landing/CRO strategy (→ revenue-growth toolkit).
  Out of scope: analytics instrumentation (→ `landing-instrumentation`
  SSOT).
  This protocol verifies that declared form/analytics endpoints exist by
  name.
  It does not design them.
- Exported-code deploys to another host follow that host's own pipeline
  records.
  This protocol governs the Webflow-side build and publish only.

## Convention records applied

- **[COD]** `shared/references/conventions/language/typescript/README.md`
  — **only for embedded JavaScript.**
  Custom JS committed in a repo follows T1 (`tsc --noEmit`).
  Plain `.js` files carry `// @ts-check`.
  It also follows T2 (`strict: true` where TypeScript is used).
  T4 applies (pinned eslint/prettier).
  T5 applies (prescriptive messages in custom code that surfaces errors).
  T6 applies (behavior assertions for custom-code logic in the repo's
  native matcher).
  **Declared gap:** no `[COD]` record exists for the Webflow visual
  builder, for HTML, or for CSS.
  Fase 6.1 states Webflow is not a language for record purposes.
  Work in those layers follows this protocol's gates, not a language
  record.
  Do not describe that work as record-covered.
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `environments-promotion.md` — primary.
    Build and verify staging first.
    Production receives the same exported/published artifact identity
    that passed staging.
    Config (form endpoints, environment-specific integrations) differs
    by environment.
    Site structure does not fork per environment.
    Prod publish requires explicit human approval on the exact
    staging-verified state.
    Declare rollback (previous publish or export snapshot) before
    publishing.
  - `secrets-runtime-baseline.md` — form backend keys, analytics ids
    that count as secrets, and any credential are referenced by name.
    The owning platform injects them at publish/embed time.
    No secret value in custom code, page settings committed to a repo,
    or this report.
    A secret found embedded in custom JS is rotated, not just removed.
    Published pages are public by definition.
  - `ci-pipeline-baseline.md` — applies **only** to a companion code
    repo when one exists (custom JS/CSS kept under version control).
    Same gates locally and in CI, lockfile-frozen installs.
    When no code repo exists, state that explicitly.
    Do not invent a pipeline record for builder clicks.

## Inputs required

- Workspace/site identification (names only in reports) and the roles
  available to the operator (who may stage, who may publish).
- Declared page inventory, CMS collections (if used), and form list.
  Include their endpoint *names* and owning environment (staging/prod).
- Custom-code inventory: embedded snippets, custom JS files in a repo
  if any, and third-party embeds by name.
- The rollback snapshot mechanism the workspace offers (previous
  publish restore and/or code export) and who verified it exists.

## Procedure

1. **Inventory.** List pages, CMS collections, forms, redirects, and
   custom code (page embeds, before-`</body>` scripts, repo-held JS).
   Record the current production state identity (export or publish
   timestamp/version the platform exposes).
   This is the rollback reference to take *before* changing anything.
   If no rollback reference is available, stop.
   Publishing without a declared rollback violates
   `environments-promotion` R6.
2. **Govern custom code first.** For repo-held JS, run frozen install.
   Run `tsc --noEmit` under strict (`// @ts-check` for `.js`).
   Run the pinned lint/format gate and the repo's behavior tests for
   custom logic (T1/T2/T4/T6).
   For workspace-only snippets, keep a text copy in the report inventory
   (code, not secrets).
   That copy makes the publish auditable and restorable.
   Scan them for embedded secret values.
   If you find one, the snippet is a rotation incident per
   `secrets-runtime-baseline`, not a publish candidate.
3. **Build on staging.** Construct or adjust the site on the staging
   environment only.
   Form endpoints point at staging targets by name.
   Production endpoints must not receive staging submissions.
4. **Verify staging.** Walk the declared page inventory.
   Every page loads and internal links resolve.
   Each form submits to its declared staging endpoint.
   Custom JS runs without console errors that break behavior.
   Capture the verification actually performed.
   Record per-page results.
   A page not visited is unverified, not passed.
5. **Snapshot the publish candidate.** Capture the export/state
   identity of exactly what staging verified.
   This identity is what promotion publishes.
   It is not a later re-clicked "equivalent".
6. **HITL gate.** Present the inventory diff vs production, staging
   verification results, and custom-code gate results.
   Also present the secret scan result and the rollback reference.
   Publish to production only on explicit human approval of that exact
   candidate.
7. **Publish and verify production.** Publish the staged candidate
   unchanged (environment config swapped by name only).
   Re-run the page walk against production endpoints.
   Pages load, forms reach their declared prod endpoints, and custom JS
   behaves.
   Record the production identity published.
8. **Rollback if verification fails.** Restore the pre-publish
   reference captured in step 1.
   Repeat the production page walk and report the divergence (what
   differed, what was rolled back).
   Do not patch production live while investigating.
   The fix itself must go through steps 2–7 as a new candidate.

## Gates

- Custom JS (when repo-held) passes T1/T2/T4/T6 gates.
  Workspace-only snippets are inventoried and secret-scanned.
- Staging page walk is complete over the declared inventory.
  Forms are verified against staging endpoints by name.
- Rollback reference captured before any change.
  HITL approval on the exact candidate before production publish.
- Production re-verification after publish, or rollback executed and
  re-verified.

## Guardrails

- Never publish from an unverified or re-edited-after-verification
  state.
  Any post-verification edit creates a new candidate.
  That candidate requires steps 4–6 again (`environments-promotion`
  R2/R5).
- No secret value in custom code, embeds, repo files, or reports.
  Published pages are world-readable (`secrets-runtime-baseline`).
- HTML/CSS/builder work is **not** described as covered by a `[COD]`
  language record.
  The gap stays declared.
- Production form endpoints never receive staging tests.
  Staging endpoints never receive production traffic.

## Evidence expected from a run

Page/CMS/form inventory and production pre-change identity (rollback
reference).
Custom-code gate exits or snippet inventory with scan result.
Staging walk results per page and the exact candidate identity approved.
HITL approval record, published production identity, and post-publish
walk results (or rollback record).
Without these, the right statement is "no site was built or published
here".

## Sources

- Macro-plan Fase 6.2, `webflow-build-site` ← puesto 29.
  The body adds Webflow + HTML/CSS/JS.
- `[COD]` `shared/references/conventions/language/typescript/README.md` (T1–T6, embedded JS only, gap declared in-protocol).
- `[INF]` `shared/references/conventions/platform/infrastructure/environments-promotion.md`, `secrets-runtime-baseline.md`, `ci-pipeline-baseline.md` (companion code repo only).
