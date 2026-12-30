# convention: local-dev-bootstrap-baseline
id: local-dev-bootstrap-baseline · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-30 · ttl_expires: 2027-06-30
parent: infrastructure

## GOAL

Local dev bootstrap is DRY, safe by default, and decoupled: cluster/DB/app
deploy is separate from GitOps publish. No target mixes local deploy with
`git add/commit/push`.

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | repo | `shared/references/engineering-standards/jidoka.md` (stop on anomaly; no destructive/silent side effects) | load-bearing | RULE R4 |
| S2 | repo | `shared/references/engineering-standards/stderr-stream-standards.md` (no /dev/null, no hidden stderr) | load-bearing | RULE R5 |
| S3 | repo | `shared/references/engineering-standards/gitflow-trunk.md` + `main-protections-hitl.md` (no push to protected/main by automation) | load-bearing | RULE R3 |
| S4 | repo | `shared/references/conventions/platform/infrastructure/local-cluster-baseline.md` (minikube rootless options) | context | RULE R1 |
| S5 | repo | `shared/references/conventions/platform/infrastructure/k8s-manifest-baseline.md` (DB base separated) | context | RULE R1 |

## RULES

- R1 [dry-atomic-targets] Bootstrap is a composition of atomic targets. Each
  target has one responsibility (cluster, db-deploy, db-ready, db-migrate,
  images-build, argocd-deploy-local, gateway). `bootstrap-dev` composes them;
  no duplicated command sequences. → S4, S5
- R2 [clean-is-explicit] Destructive cleanup (`minikube delete`, terraform
  state clean) runs only with explicit flag (`CLEAN=1` / `--clean` equivalent).
  Default bootstrap does not destroy. → S1
- R3 [deploy-not-publish] Local deploy/sync targets MUST NOT run `git add`,
  `git commit`, or `git push`. GitOps publish is a separate explicit target
  (`dev-gitops-publish`) with guardrails: clean tree (or explicit override),
  explicit remote/branch (never hardcode `main`), and no auto-commit. → S1, S3
- R4 [guardrails-fail-closed] Publish/deploy targets fail with actionable
  message on unsafe state (dirty tree, wrong branch, missing confirmation).
  No silent `|| true` on safety checks. → S1
- R5 [observable-logs] No discarding stderr to a null device; capture to a log
  file when output must be stored (stderr folded into the same log file). → S2

## BASELINE CHECKLIST

- [ ] `bootstrap-dev` contains no `git add/commit/push`
- [ ] `CLEAN=1` gates destructive cleanup
- [ ] `dev-db-deploy` / `dev-db-ready` / `dev-db-migrate` are atomic and reused
- [ ] `dev-gitops-publish` is explicit and guarded (clean tree, explicit branch)
- [ ] `make -n bootstrap-dev` shows only local actions

## COUNTEREXAMPLES

```make
# wrong: bootstrap mixes local deploy + git publish + hardcoded main
bootstrap-dev:
	$(MAKE) dev-minikube-destroy
	git add -A && git commit -m "dev" && git push origin main

# right: compose local targets; publish is explicit
bootstrap-dev:
	$(MAKE) dev-minikube-deploy
	$(MAKE) dev-db-deploy
	$(MAKE) dev-db-ready
	$(MAKE) dev-argocd-deploy   # local sync only

dev-gitops-publish: ## explicit; guarded
	@test -z "$$(git status --porcelain)" || (echo "dirty tree"; exit 1)
	git push origin "$(GIT_BRANCH)"
```

## GATES

- local: `make -n bootstrap-dev | grep -E 'git (add|commit|push)'` returns no matches.
- local: `make -n bootstrap-dev` shows `dev-db-deploy` + `dev-db-ready`.

## RECEIPT

<!-- candidate_sha + risk tier + lenses + verdict — se emite con el primer
     dogfood ejecutado sobre un repo consumidor; este record sigue draft. -->
