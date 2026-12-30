# platform/infrastructure — `[INF]` infra-conventions

Índice del record-group de infraestructura. Cada tema tiene su propio
record (molde `shared/conventions-record`, `level: platform`,
`parent: infrastructure`); este índice solo compone el grupo.

## Records

| Record | Tema | SSOT referenciado (no copiado) |
|---|---|---|
| [`iac-terraform-baseline`](./iac-terraform-baseline.md) | IaC / Terraform | CIS (scan IaC), TCC (pin de toolchain) |
| [`container-image-baseline`](./container-image-baseline.md) | Imagen de contenedor | TCC (ABI única), DPC (cache por lockfile+ABI), CIS (scan) |
| [`ci-pipeline-baseline`](./ci-pipeline-baseline.md) | Pipeline CI | CIS, DPC, TCC, PCH; extiende [`platform/ci-workflows`](../ci-workflows/README.md) |
| [`observability-baseline`](./observability-baseline.md) | Observabilidad | extiende [`platform/observability`](../observability/README.md); CIS (gates) |
| [`secrets-runtime-baseline`](./secrets-runtime-baseline.md) | Secretos en runtime | CIS (secret scan); mapa de credenciales de agentes en `AGENTS.md` |
| [`environments-promotion`](./environments-promotion.md) | Ambientes y promoción | REL, GGT, CIS (ver rutas en el record) |
| [`local-cluster-baseline`](./local-cluster-baseline.md) | Clúster local (minikube) | TDM (pin/coverage), TCC (paridad local/CI); opciones: podman --rootless + containerd|cri-o (+runc) |
| [`k8s-manifest-baseline`](./k8s-manifest-baseline.md) | Manifests K8s (Kustomize) | DSMS (dominio=ownership), TCC; base por componente + overlay por entorno; Minikube por defecto |
| [`local-dev-bootstrap-baseline`](./local-dev-bootstrap-baseline.md) | Bootstrap dev local (Make) | Jidoka, StS, GGT/MPH; DRY, CLEAN=1 explícito, deploy local ≠ gitops publish |

Rutas completas del SSOT (relativas a la raíz del monorepo):

- CIS: `shared/references/engineering-standards/ci-security-standards.md`
- TCC: `shared/references/engineering-standards/toolchain-local-ci-consistency.md`
- DPC: `shared/references/engineering-standards/dependency-caching.md`
- PCH: `shared/references/engineering-standards/pre-commit-hooks.md`
- REL: `shared/references/engineering-standards/release-cut.md`
- GGT: `shared/references/engineering-standards/gitflow-trunk.md`

## Cómo se compone la convención `[INF]`

1. Nace un cambio de infraestructura en un repo consumidor (módulo
   Terraform, `Containerfile`, workflow de CI, servicio observable).
2. Se aplican, en orden, el baseline del tema tocado y los SSOT que cita.
   Si un SSOT cambia, el record no se edita: la referencia ya apunta al
   texto vigente.
3. Se marca el checklist del record y se corre su gate dogfood declarado.
4. El reporte de `code-conventions-audit` consume este grupo como fuente
   warn-no-block (ver su protocolo en assurance).

## Non-goals

- Sin comandos por proveedor cloud: los prefijos `aws-*`/`azure-*`/
  `google-*` pertenecen a `well-architected-frameworks-toolkit`.
- Sin skills nuevas y sin `_dogfood/infrastructure/` en esta change
  (follow-up cuando un consumidor real adopte los baselines).
- Los records están en `status: draft` hasta su primer dogfood ejecutado
  sobre un repo consumidor.
