# node-deploy-serverless — protocol

Status: **smoke pendiente declarado.** No account, stack, or function
was deployed in this change, and this protocol claims none. A deploy
exists only when the evidence section below is produced by a real run
behind its HITL gate.

## Scope

Deploy a Node API (built under `node-build-api`) in serverless shape:
compute as functions, release artifacts in object storage, static
hosting where the repo declares it, and hosted identity — wired
through the consuming repo's own IaC, promoted dev → staging → prod,
and rolled back by redeploying the previous artifact.

Trigger context (macro-plan Fase 6.2, puesto 1): the role body cites
hosted serverless surfaces (functions, object storage, hosted auth,
hosted frontend). Those are provider *roles* here. The concrete
provider, its CLI, and its Well-Architected review belong to the
consuming repo's IaC and to `well-architected-frameworks-toolkit`
respectively.

## Frontier

- In scope: artifact packaging, IaC plan review, environment-scoped
  config/secrets wiring, promotion order, post-deploy probes, rollback.
- Out of scope: creating provider-specific skills (the
  `aws-`/`azure-`/`google-` prefixes are exclusive to the WAF toolkit;
  there is no `aws-deploy-serverless` here by design), provider
  architecture review (→ WAF), pipeline security families (→ assurance
  CIS), cost estimation of the deployed shape (→ WAF cost skills).
- If the repo's IaC tool is not the pinned one this protocol assumes
  (Terraform per `[INF] iac-terraform-baseline`), the protocol still
  applies by equivalence: pinned tool/provider versions, a reviewable
  plan artifact before apply, remote state with lock, human approval
  on the exact plan before production apply. Name the equivalence in
  the report; never apply on faith.

## Convention records applied

- **[COD]** `shared/references/conventions/language/typescript/README.md`
  — the handler/function code passes the same T1–T6 gates as
  `node-build-api` before packaging; a deploy never carries code that
  fails `tsc --noEmit` or the test suite.
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `iac-terraform-baseline.md` — primary: pinned tool/provider
    versions, remote locked state, no state or secret tfvars in repo,
    `plan` artifact reviewed before any `apply`, production apply only
    with human approval on that exact plan, modules pinned by
    tag/commit, owner/environment tags, protected destructive changes.
  - `environments-promotion.md` — same artifact promoted by version
    (bundle hash / image digest / commit+version), dev → staging →
    prod order, gates green in the origin environment, HITL gate on
    the exact artifact before prod, rollback declared before promoting.
  - `secrets-runtime-baseline.md` — each environment reads only its
    own secrets from the manager by scoped identity; function config
    carries variable names, values injected at runtime; nothing secret
    in the bundle, the state file committed to repo, or the logs.
  - `ci-pipeline-baseline.md` — the pipeline that packages and plans
    uses the same pinned toolchain as local; IaC format/validate/scan
    fail the PR (CIS families per the baseline).

## Inputs required

- The built artifact from `node-build-api` with its evidence (commit,
  gate results). No evidence, no deploy.
- The repo's IaC tree with pinned versions and its declared
  environments (names and order), plus the rollback artifact/version.
- Secret *names* per environment and the identity each environment
  authenticates with. Values never transit through repo, chat, or
  report.
- Explicit human approval for the production step, given on the exact
  plan/artifact — requested only at that step, never pre-granted for
  the whole procedure.

## Procedure

1. **Re-run the build gates** ([COD] T1–T6 via `node-build-api`) on the
   exact commit to be deployed. Package the artifact from that commit;
   record its identity (version string + content hash).
2. **Validate IaC.** Format check, `validate`, and the IaC security
   scan of the repo's CI (`[INF] iac-terraform-baseline` R5). A red
   scan blocks packaging, not just promotion.
3. **Plan the target environment.** Produce the reviewable plan for
   the first environment in the declared order (dev). Attach it to the
   report. Confirm no secret values in plan output or tfvars examples
   (names only).
4. **Apply to dev, probe.** Apply only after the plan is reviewed.
   Probe the deployed health route and one representative function
   path; capture statuses as evidence.
5. **Promote unchanged.** For staging, then prod: re-plan against that
   environment, confirm the artifact identity is byte-identical to the
   one probed in the previous environment (`environments-promotion`
   R2), and verify origin gates stayed green.
6. **HITL gate before prod.** Present the exact prod plan, artifact
   identity, probe evidence from staging, and the declared rollback.
   Apply to prod only on explicit human approval of that plan.
7. **Post-deploy verification.** Probe health and the representative
   path in prod; check logs carry correlation ids and no secrets.
   Record deployed version per environment.
8. **Rollback path.** If any probe fails: stop promoting, redeploy the
   previous artifact version by the same plan/HITL path, re-probe, and
   report divergence. Rebuilding "the same" bundle instead of
   redeploying the recorded artifact is prohibited by construction.

## Gates

- Build gates (T1–T6) green on the deployed commit.
- IaC format/validate/scan green; plan artifact exists and was
  reviewed before every apply.
- Promotion probes green in each origin environment before the next
  hop; prod apply has recorded HITL approval on the exact plan.
- Rollback artifact identified before the first apply.

## Guardrails

- Never `apply` from a push or a chat instruction alone: plan first,
  approval on the exact plan, then apply (`iac-terraform-baseline` R3).
- No state files, tfvars with values, or secret copies in the repo;
  state lives in the locked remote backend.
- Destructive replacements carry declared protection; a plan showing
  unreviewed destroys stops the procedure.
- Costs and provider architecture fitness are reported as pointers to
  WAF skills, never asserted from this protocol.

## Evidence expected from a run

Artifact identity and commit, per-environment plan artifacts, HITL
approvals with the exact plan they approved, probe results per
environment, deployed version per environment, and rollback artifact
reference. Absent any of these, the correct statement is "deploy not
executed", however the console looks.

## Sources

- Macro-plan Fase 6.2, `node-deploy-serverless` ← puesto 1 (body cites
  the hosted serverless surfaces named in Scope).
- `[COD]` `shared/references/conventions/language/typescript/README.md` (T1–T6).
- `[INF]` `shared/references/conventions/platform/infrastructure/iac-terraform-baseline.md`, `environments-promotion.md`, `secrets-runtime-baseline.md`, `ci-pipeline-baseline.md`.
