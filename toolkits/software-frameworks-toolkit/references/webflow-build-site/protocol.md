# webflow-build-site — protocol

Status: **smoke pendiente declarado.** No Webflow workspace, site, or
publish action was accessed in this change. This protocol is the
procedure a real workspace requires; until its evidence section is
produced by a real run, no site build or publish is claimed anywhere.

## Scope

Build and publish a site in Webflow: inventory what exists, build on
staging first, keep custom code under the language record that covers
it, verify pages and forms, and publish to production only behind a
human gate with a rollback snapshot to return to.

Trigger context (macro-plan Fase 6.2, puesto 29): Webflow role whose
body adds HTML/CSS/JS. Webflow is a visual builder plus hosted
publishing, not a language with its own record — see the `[COD]`
section for exactly what is and is not covered.

## Frontier

- In scope: site inventory, staging-first construction, custom
  HTML/CSS/JS governance, page/form verification, publish gate,
  rollback snapshot.
- Out of scope: CMS-driven content operations at scale, e-commerce
  configuration, custom backend/API development (→ `node-build-api` /
  `dotnet-build-api`), landing/CRO strategy (→ revenue-growth
  toolkit), analytics instrumentation (→ `landing-instrumentation`
  SSOT). This protocol verifies that declared form/analytics
  endpoints exist by name; it does not design them.
- Exported-code deploys to another host follow that host's own
  pipeline records; this protocol governs the Webflow-side build and
  publish only.

## Convention records applied

- **[COD]** `shared/references/conventions/language/typescript/README.md`
  — **only for embedded JavaScript.** Custom JS committed in a repo
  follows T1 (`tsc --noEmit`; plain `.js` files carry `// @ts-check`),
  T2 (`strict: true` where TypeScript is used), T4 (pinned
  eslint/prettier), T5 (prescriptive messages in custom code that
  surfaces errors), and T6 (behavior assertions for custom-code logic
  in the repo's native matcher). **Declared gap:** no `[COD]` record
  exists for the Webflow visual builder, for HTML, or for CSS (Fase
  6.1 states Webflow is not a language for record purposes). Work in
  those layers follows this protocol's gates, not a language record,
  and must not be described as record-covered.
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `environments-promotion.md` — primary: staging is built and
    verified first; production receives the same exported/published
    artifact identity that passed staging; config (form endpoints,
    environment-specific integrations) differs by environment, site
    structure does not fork per environment; prod publish requires
    explicit human approval on the exact staging-verified state;
    rollback (previous publish or export snapshot) is declared before
    publishing.
  - `secrets-runtime-baseline.md` — form backend keys, analytics ids
    that count as secrets, and any credential are referenced by name
    and injected at publish/embed time by the owning platform; no
    secret value in custom code, page settings committed to a repo,
    or this report. A secret found embedded in custom JS is rotated,
    not just removed — published pages are public by definition.
  - `ci-pipeline-baseline.md` — applies **only** to a companion code
    repo when one exists (custom JS/CSS kept under version control):
    same gates locally and in CI, lockfile-frozen installs. When no
    code repo exists, state that explicitly; do not invent a pipeline
    record for builder clicks.

## Inputs required

- Workspace/site identification (names only in reports) and the roles
  available to the operator (who may stage, who may publish).
- Declared page inventory, CMS collections (if used), and form list
  with their endpoint *names* and owning environment (staging/prod).
- Custom-code inventory: embedded snippets, custom JS files in a repo
  if any, and third-party embeds by name.
- The rollback snapshot mechanism the workspace offers (previous
  publish restore and/or code export) and who verified it exists.

## Procedure

1. **Inventory.** List pages, CMS collections, forms, redirects, and
   custom code (page embeds, before-`</body>` scripts, repo-held JS).
   Record the current production state identity (export or publish
   timestamp/version the platform exposes) as the rollback reference
   *before* changing anything. If no rollback reference can be taken,
   stop: publishing without a declared rollback violates
   `environments-promotion` R6.
2. **Govern custom code first.** For repo-held JS: frozen install,
   `tsc --noEmit` under strict (`// @ts-check` for `.js`), pinned
   lint/format check, and the repo's behavior tests for custom logic
   (T1/T2/T4/T6). For workspace-only snippets: keep a text copy in the
   report inventory (code, not secrets) so the publish is auditable
   and restorable; scan them for embedded secret values — find one,
   and the snippet is a rotation incident per
   `secrets-runtime-baseline`, not a publish candidate.
3. **Build on staging.** Construct/adjust the site on the staging
   environment only. Form endpoints point at staging targets (by
   name); production endpoints must not receive staging submissions.
4. **Verify staging.** Walk the declared page inventory: every page
   loads, internal links resolve, each form submits to its declared
   staging endpoint, custom JS runs without console errors that break
   behavior (capture the check actually performed). Record per-page
   results; a page not visited is unverified, not passed.
5. **Snapshot the publish candidate.** Capture the export/state
   identity of exactly what staging verified. This identity — not a
   later re-clicked "equivalent" — is what promotion publishes.
6. **HITL gate.** Present: inventory diff vs production, staging
   verification results, custom-code gate results, secret scan
   result, and the rollback reference. Publish to production only on
   explicit human approval of that exact candidate.
7. **Publish and re-verify production.** Publish the staged candidate
   unchanged (environment config swapped by name only). Re-run the
   page walk against production endpoints: pages load, forms reach
   their declared prod endpoints, custom JS behaves. Record the
   production identity published.
8. **Rollback if verification fails.** Restore the pre-publish
   reference captured in step 1, repeat the production page walk, and
   report the divergence (what differed, what was rolled back). Do not
   patch production live while investigating unless the fix itself
   goes through steps 2–7 as a new candidate.

## Gates

- Custom JS (when repo-held) passes T1/T2/T4/T6 gates; workspace-only
  snippets inventoried and secret-scanned.
- Staging page walk complete over the declared inventory, forms
  verified against staging endpoints by name.
- Rollback reference captured before any change; HITL approval on the
  exact candidate before production publish.
- Production re-verification after publish, or rollback executed and
  re-verified.

## Guardrails

- Never publish from an unverified or re-edited-after-verification
  state: any post-verification edit creates a new candidate requiring
  steps 4–6 again (`environments-promotion` R2/R5).
- No secret value in custom code, embeds, repo files, or reports —
  published pages are world-readable (`secrets-runtime-baseline`).
- HTML/CSS/builder work is **not** described as covered by a `[COD]`
  language record; the gap stays declared.
- Production form endpoints never receive staging tests; staging
  endpoints never receive production traffic.

## Evidence expected from a run

Page/CMS/form inventory, production pre-change identity (rollback
reference), custom-code gate exits or snippet inventory with scan
result, staging walk results per page, the exact candidate identity
approved, HITL approval record, published production identity, and
post-publish walk results (or rollback record). Without these, the
correct statement is "no site was built or published here".

## Sources

- Macro-plan Fase 6.2, `webflow-build-site` ← puesto 29 (Webflow +
  HTML/CSS/JS in body).
- `[COD]` `shared/references/conventions/language/typescript/README.md` (T1–T6, embedded JS only; gap declared in-protocol).
- `[INF]` `shared/references/conventions/platform/infrastructure/environments-promotion.md`, `secrets-runtime-baseline.md`, `ci-pipeline-baseline.md` (companion code repo only).
