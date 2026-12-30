# convention: iac-terraform-baseline
id: iac-terraform-baseline · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-15 · ttl_expires: 2027-06-15
parent: infrastructure

## GOAL

Un módulo Terraform "bien escrito" bajo este record deja rastro revisable
(plan) antes de tocar infraestructura real, pinea su toolchain y nunca
persiste estado ni secretos en el repo.

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | repo | `shared/references/engineering-standards/ci-security-standards.md` (CIS, scan de IaC con Trivy `CRITICAL,HIGH`) | load-bearing | RULES R4, R5 |
| S2 | repo | `shared/references/engineering-standards/toolchain-local-ci-consistency.md` (TCC, toolchain canónica única pineada) | load-bearing | RULE R1 |
| S3 | repo | `shared/references/conventions/platform/ci-workflows/README.md` (vocabulario exacto de herramientas en CI) | load-bearing | RULE R3 |
| S4 | repo | `shared/references/engineering-standards/pre-commit-hooks.md` (PCH, hooks vendorizados repo-wide) | context | RULE R5 |

## RULES

- R1 [pinned-toolchain] La versión de Terraform y de cada provider se pinea
  en el módulo (`required_version` + constraints de provider); CI y local
  usan el mismo pin, nunca `latest` → S2
- R2 [state-discipline] El estado vive en backend remoto con lock; jamás
  `terraform.tfstate` ni tfvars con secretos commiteados (los tfvars de
  ejemplo llevan solo nombres de variables, sin valores) → S1
- R3 [plan-before-apply] Todo cambio pasa por `terraform plan` revisable
  (artefacto adjunto al PR) y el `apply` a producción exige aprobación
  humana sobre ese plan exacto; nunca apply directo desde un push → S3
- R4 [module-pinning] Los módulos remotos se referencian por tag o commit
  inmutable, nunca por rama flotante → S1
- R5 [guardrails] `terraform fmt -check`, `validate` y el scan IaC de CIS
  corren en CI y fallan el PR; un drift detectado por `plan` periódico se
  abre como hallazgo separado, no se corrige en el PR que lo descubre → S1, S4
- R6 [blast-radius] Recursos destructivos (`destroy`, reemplazos) llevan
  protección declarada (`prevent_destroy` o aprobación reforzada) y
  etiquetas de owner/entorno en todo recurso → S1

## BASELINE CHECKLIST

- [ ] `required_version` y constraints de provider pineados, sin `latest`
- [ ] Backend remoto con lock activo; `tfstate` fuera del repo (gitignore)
- [ ] `*.tfvars` commiteados solo con nombres; secretos fuera (ver
      `secrets-runtime-baseline.md`)
- [ ] Módulos remotos por tag/commit inmutable
- [ ] Plan de CI adjunto al PR; apply a prod con aprobación HITL
- [ ] `fmt -check` + `validate` + scan IaC (CIS) verdes en el PR
- [ ] Tags de owner/entorno en todo recurso; destructivos protegidos
- [ ] Drift: `plan` periódico con hallazgo separado si aparece

## COUNTEREXAMPLES

```hcl
# ❌ wrong: rama flotante, sin pin, tfstate commiteado
module "vpc" { source = "git::https://example.invalid/vpc.git//modules/vpc?ref=main" }
# + terraform.tfstate en el repo "para compartir"

# ✅ right: pin inmutable + backend remoto con lock
terraform {
  required_version = ">= 1.6, < 2.0"
  backend "s3" { bucket = "tf-state"  key = "app/prod.tfstate"  dynamodb_table = "tf-lock" }
}
module "vpc" { source = "git::https://example.invalid/vpc.git//modules/vpc?ref=v1.4.2" }
```

## GATES

- local: `terraform fmt -check -diff -recursive` +
  `terraform init -backend=false -input=false` + `terraform validate`
- CI: lo local + el scan IaC de CIS (`shared/references/engineering-standards/ci-security-standards.md`)
  + `terraform plan -input=false -out=tfplan` con rol de solo lectura;
  el plan es el artefacto que aprueba el revisor

Dogfood concreto: en un módulo hello-service de sandbox, correr el gate
local completo (exit 0) y un `plan` vacío (`No changes`) contra un backend
efímero; adjuntar `tfplan` como evidencia de que el camino plan→apply
funciona sin tocar infraestructura real.

## LESSONS

- L1: Un ref flotante (`?ref=main`) convierte cada `init` en una lotería
  de versión; el pin inmutable es lo que hace reproducible el plan → RULE R4

## RECEIPT

<!-- candidate_sha + risk tier + lenses + verdict — se emite con el primer
     dogfood ejecutado sobre un repo consumidor; este record sigue draft. -->
