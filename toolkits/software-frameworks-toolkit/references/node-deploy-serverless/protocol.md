# node-deploy-serverless — protocol

Status: **smoke pendiente declarado.** This change deployed no account,
stack, or function.
This protocol claims none.
A deploy exists only when a real run produces the evidence section below
behind its HITL gate.

## Scope

Deploy a Node API (built under `node-build-api`) in serverless shape.
Compute runs as functions.
Release artifacts live in object storage.
Static hosting applies where the repo declares it.
Hosted identity is wired through the consuming repo's own IaC.
Promote dev → staging → prod.
Roll back by redeploying the previous artifact.

Trigger context (macro-plan Fase 6.2, puesto 1): the role body cites
hosted serverless surfaces (functions, object storage, hosted auth,
hosted frontend).
Those are provider *roles* here.
The concrete provider, its CLI, and its Well-Architected review belong
to the consuming repo's IaC and to `well-architected-frameworks-toolkit`
respectively.

## Frontier

- In scope: artifact packaging, IaC plan review, environment-scoped
  config/secrets wiring, promotion order, post-deploy probes, rollback.
- Out of scope: creating provider-specific skills.
  The `aws-`/`azure-`/`google-` prefixes are exclusive to the WAF toolkit.
  There is no `aws-deploy-serverless` here by design.
- Out of scope: provider architecture review (→ WAF).
  Out of scope: pipeline security families (→ assurance CIS).
  Out of scope: cost estimation of the deployed shape (→ WAF cost skills).
- This protocol assumes the pinned IaC tool (Terraform per
  `[INF] iac-terraform-baseline`).
  If the repo uses another tool, the protocol still applies by
  equivalence.
  Requirements: pinned tool/provider versions, a reviewable plan artifact
  before apply, remote state with lock, and human approval on the exact
  plan before production apply.
  Name the equivalence in the report.
  Never apply on faith.

## Convention records applied

- **[COD]** `shared/references/conventions/language/typescript/README.md`
  — the handler/function code passes the same T1–T6 gates as
  `node-build-api` before packaging.
  A deploy never carries code that fails `tsc --noEmit` or the test
  suite.
- **[INF]** by path in
  `shared/references/conventions/platform/infrastructure/`:
  - `iac-terraform-baseline.md` — primary.
    Pin tool/provider versions and use remote locked state.
    No state or secret tfvars in the repo.
    Review a `plan` artifact before any `apply`.
    Production apply needs human approval on that exact plan.
    Pin modules by tag/commit.
    Add owner/environment tags.
    Protect destructive changes.
  - `environments-promotion.md` — promote the same artifact by version
    (bundle hash / image digest / commit+version).
    Use dev → staging → prod order.
    Gates must be green in the origin environment.
    A HITL gate applies to the exact artifact before prod.
    Declare rollback before promoting.
  - `secrets-runtime-baseline.md` — each environment reads only its own
    secrets from the manager by scoped identity.
    Function config carries variable names.
    Values are injected at runtime.
    Nothing secret in the bundle, in a committed state file, or in the
    logs.
  - `ci-pipeline-baseline.md` — the pipeline that packages and plans uses
    the same pinned toolchain as local.
    IaC format and scan fail the PR (CIS families per the baseline).

## Inputs required

- The built artifact from `node-build-api` with its evidence (commit,
  gate results).
  No evidence, no deploy.
- The repo's IaC tree with pinned versions and its declared
  environments (names and order).
  Also the rollback artifact/version.
- Secret *names* per environment and the identity each environment
  authenticates with.
  Values never transit through repo, chat, or report.
- Explicit human approval for the production step.
  Approval applies to the exact plan/artifact.
  Request it only at that step.
  Never pre-grant it for the whole procedure.

## Procedure

1. **Re-run the build gates** ([COD] T1–T6 via `node-build-api`) on the
   exact commit to be deployed.
   Package the artifact from that commit.
   Record its identity (version string + content hash).
2. **Verify IaC.** Run the format gate, `validate`, and the IaC security
   scan of the repo's CI (`[INF] iac-terraform-baseline` R5).
   A red scan blocks packaging, not just promotion.
3. **Plan the target environment.** Produce the reviewable plan for
   the first environment in the declared order (dev).
   Attach it to the report.
   Verify no secret values in plan output or tfvars examples (names only).
4. **Apply to dev, probe.** Apply only after plan review.
   Probe the deployed health route and one representative function path.
   Capture statuses as evidence.
5. **Promote unchanged.** For staging, then prod: re-plan against that
   environment.
   Verify the artifact identity is byte-identical to the one probed in
   the previous environment (`environments-promotion` R2).
   Verify origin gates stayed green.
6. **HITL gate before prod.** Present the exact prod plan, artifact
   identity, staging probe evidence, and the declared rollback.
   Apply to prod only on explicit human approval of that plan.
7. **Post-deploy verification.** Probe health and the representative path
   in prod.
   Verify logs carry correlation ids and no secrets.
   Record deployed version per environment.
8. **Rollback path.** If any probe fails, stop promoting.
   Redeploy the previous artifact version by the same plan/HITL path.
   Re-probe and report divergence.
   Rebuilding "the same" bundle instead of redeploying the recorded
   artifact is prohibited by construction.

## Gates

- Build gates (T1–T6) green on the deployed commit.
- IaC format and scan green.
  A plan artifact exists and was reviewed before every apply.
- Promotion probes green in each origin environment before the next hop.
  Prod apply has recorded HITL approval on the exact plan.
- Rollback artifact identified before the first apply.

## Guardrails

- Never `apply` from a push or a chat instruction alone.
  Plan first, then approval on the exact plan, then apply
  (`iac-terraform-baseline` R3).
- No state files, tfvars with values, or secret copies in the repo.
  State lives in the locked remote backend.
- Destructive replacements carry declared protection.
  A plan showing unreviewed destroys stops the procedure.
- Costs and provider architecture fitness are pointers to WAF skills.
  Never assert them from this protocol.

## Evidence expected from a run

Artifact identity and commit, per-environment plan artifacts, and HITL
approvals with the exact plan they approved.
Also probe results and deployed version per environment.
Also the rollback artifact reference.
Absent any of these, the right statement is "deploy not executed",
however the console looks.

## Sources

- Macro-plan Fase 6.2, `node-deploy-serverless` ← puesto 1.
  The body cites the hosted serverless surfaces named in Scope.
- `[COD]` `shared/references/conventions/language/typescript/README.md` (T1–T6).
- `[INF]` `shared/references/conventions/platform/infrastructure/iac-terraform-baseline.md`, `environments-promotion.md`, `secrets-runtime-baseline.md`, `ci-pipeline-baseline.md`.
