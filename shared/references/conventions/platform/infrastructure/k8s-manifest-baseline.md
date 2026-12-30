# convention: k8s-manifest-baseline
id: k8s-manifest-baseline · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-30 · ttl_expires: 2027-06-30
parent: infrastructure

## GOAL

Kubernetes manifests are composed by Kustomize base/overlay, with one
reusable base per component (DB, backend, gateway) and overlays that only
compose/patch per environment. Local dev uses Minikube from the start by
default (not ad-hoc bare containers).

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | repo | `shared/references/engineering-standards/dsms-ifs-cps.md` (DSMS: domain boundary = ownership boundary; one unit, one owner) | load-bearing | RULE R1 |
| S2 | repo | `shared/references/conventions/platform/infrastructure/local-cluster-baseline.md` (rootless podman + containerd/cri-o options for minikube) | load-bearing | RULE R4 |
| S3 | repo | `shared/references/engineering-standards/toolchain-local-ci-consistency.md` (TCC: local/CI parity) | context | RULE R4 |

## RULES

- R1 [base-per-component] Each reusable infra component gets its own
  Kustomize base (`k8s/base/<component>/`): manifests + config needed to
  run that component. No duplicated manifest copies across overlays. → S1
- R2 [overlay-composes] Overlays (`k8s/overlays/<env>/`) compose bases and
  apply only env-specific patches/images/namespace wiring. Overlay does not
  re-declare component internals. → S1
- R3 [db-base-separated] Database (postgres + init config + service/namespace
  as needed) is a separate base (`k8s/base/postgres` or `k8s/base/db`), not
  embedded inside an app overlay. Make/ops targets can deploy DB only
  (`kubectl apply -k k8s/base/postgres`) without deploying the app. → S1
- R4 [minikube-default-local] Default local execution path is Minikube from
  the start (pinned driver/runtime per local-cluster-baseline), not bare
  `podman run`/ad-hoc containers. Bare container runs are allowed only for
  isolated one-off debugging, not as the project dev baseline. → S2, S3

## BASELINE CHECKLIST

- [ ] `k8s/base/<component>/kustomization.yaml` exists per reusable component
- [ ] DB has its own base; overlay includes it via `resources`
- [ ] Overlay contains only composition + env patches/images
- [ ] `kubectl apply -k k8s/base/postgres` works independently (DB-only)
- [ ] Local dev documented as Minikube path (driver/runtime explicit)
- [ ] No duplicated postgres/service/configmap manifests across overlays

## COUNTEREXAMPLES

```yaml
# ❌ wrong: overlay owns DB internals (duplicated per env)
resources:
  - ../../base/backend
  - postgres.yaml          # DB manifest copied into overlay
configMapGenerator:
  - name: pg-init-roles
    files: [00roles.sql=init-00roles.sql]

# ✅ right: DB is a base, overlay composes
resources:
  - ../../base/backend
  - ../../base/postgres    # reusable DB base
```

## GATES

- local: `kubectl kustomize k8s/base/postgres >/tmp/db.yaml` and
  `kubectl kustomize k8s/overlays/e2e-local >/tmp/e2e.yaml` both exit 0.
- structure: no `postgres.yaml` copy inside overlays when a base exists.

## LESSONS

- L1: Embedding DB manifests inside an app overlay couples "bring up DB" to
  "bring up app" and forces bootstrap targets to deploy more than needed.
  A DB base makes `dev-db-deploy` DRY and safe. → RULE R3

## RECEIPT

<!-- candidate_sha + risk tier + lenses + verdict — se emite con el primer
     dogfood ejecutado sobre un repo consumidor; este record sigue draft. -->
