# Branching Strategy — by Repository Type

> Adaptable from day one. Field-hardened across multi-repo SaaS deliveries
> (infra/GitOps trunk-based vs application feature branches). This standard
> defines branches, names, and protection by **repository type**. It is not a
> framework that demands a single topology.

## General principles

Choose the strategy by repository type. Do not apply one strategy to the
whole monorepo:

* **Infrastructure & GitOps**: Trunk-based. `main` is the only source of truth.
  Environments split by directories or overlays (Kustomize).
* **Application code**: Environment branching (GitFlow variant). Branches
  (`dev`, `stage`, `main`) map 1:1 to environments, with promotion between them.
* **Docs**: Direct trunk-based. PRs carry changes. An org ruleset blocks
  direct commits to `main`.

## Standards by repository type

### 1. Application monorepo (Flutter / app / backend)

**Strategy**: Environment branching (GitFlow).

Long-lived branches:

| Branch | Environment | Protection |
| --- | --- | --- |
| `dev` | Dev (default) | Open, but PR recommended |
| `stage` | Staging | PR only (promoted from `dev`) |
| `main` | Production | PR only (releases, manual approval gate) |

Flow:

1. **Feature**: `feature/{issue}-{slug}` from `dev`.
2. **Dev**: PR to `dev`. The merge deploys to Dev.
3. **Staging**: PR from `dev` to `stage`. The merge deploys to Staging.
4. **Production**: PR from `stage` to `main`. The merge triggers the Prod
   deploy with a manual approval gate.

### 2. Infrastructure (Terraform / Pulumi)

**Strategy**: Trunk-based with environment directories.

* Single branch **`main`**.
* Isolation by folders: `environments/{dev,stage,prod}`. Not by branches.
* Flow: changes in `environments/stage/*` on a `feat/*` branch go to a PR to
  `main`. CI runs `terraform plan` for the affected environment. On merge, CI
  applies `terraform apply` in the matching environment.

### 3. GitOps (manifests + ArgoCD)

**Strategy**: Trunk-based with overlays.

* Single branch **`main`**.
* Environment changes use Kustomize overlays (`k8s/overlays/{dev,staging,prod}`).
* Flow: CI updates the image tag in the matching overlay. The change goes to
  a PR to `main`. ArgoCD detects the change and syncs the cluster. Prod
  promotion copies or updates the prod overlay in a new PR.

### 4. Documentation

* Direct trunk-based. PRs carry every change. The org ruleset blocks direct
  commits to `main`.

## Naming conventions

### Branches

Format: `type/short-description-reference` (use the tracker id in lowercase,
for example `hab-123`).

| Type | Use | Example |
| --- | --- | --- |
| `feat` | New feature | `feat/DEV-123-login-page` |
| `fix` | Bug fix | `fix/DEV-124-header-alignment` |
| `docs` | Docs only | `docs/update-readme` |
| `chore` | Maintenance / deps | `chore/update-flutter-3` |
| `refactor` | No behavior change | `refactor/user-service` |
| `infra` | Infrastructure changes | `infra/add-redis-cluster` |
| `hotfix` | Urgent, from `main` | `hotfix/DEV-999-critical` |
| `release` | Candidate cut | `release/1.4.0` |

### Commits (Conventional Commits)

Commit message format follows **CvC — Conventional Commits** (see
[`conventional-commits.md`](conventional-commits.md)). That standard defines the
format, allowed types, and examples. Do not redefine them here.

## Branch protection rules

For critical branches (`main`, `stage`, `dev`), canonical detail lives in
GGT and MPH:

1. **PR required. Approval only at the `main` cut.** `dev` requires a PR and
   status checks. It does not require a founder review (MPH s6). `main`
   requires at least 1 approval and code-owner review.
2. **Require status checks.** The ruleset requires the check contexts. It
   does not only run them. The suite covers tests, lint, and static analysis.
3. **No direct pushes.** `deletion` and `non_fast_forward` rules protect
   `main` and `dev`. Automatic head-branch deletion runs after merge
   (`delete_branch_on_merge`).
   - **`main` and `dev` are never a PR head.** With `delete_branch_on_merge`
     on, merging a PR whose head is `main`/`dev` deletes that branch (this
     happened to `origin/main` of vainilla-engine on 2026-12-22). Synchronize
     branches with a fast-forward or a temporary head branch, never with a PR
     whose head is a long-lived branch.
   - **Never delete, force-push, or mirror over `main`/`dev`.** Client hook:
     `shared/hooks/deny-delete-main-dev`. Server side:
     `shared/bootstrap/scripts/protect-long-lived-branches.sh` (ruleset
     `Never delete main or dev` with no bypass actors + classic protection with
     `enforce_admins`). Machine-readable policy:
     `shared/references/policies/policies.yml` (`long_lived_branches`).
4. **Merge commits, no linear history.** Features integrate with a merge
   commit (NSQ). `required_linear_history` stays off.

## Adoption order

1. Define the repository types in the monorepo (app vs infra vs gitops vs docs).
2. Document the long-lived branches and their environment map (`docs/branching.md`).
3. Configure the org rulesets (branch protection, mandatory PR).
4. Link `AGENTS.md` to this standard. Do not copy the full text there.
