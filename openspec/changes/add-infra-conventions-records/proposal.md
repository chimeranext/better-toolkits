# Proposal — add-infra-conventions-records

Change ID: `add-infra-conventions-records`

## Why

La infraestructura hoy está dispersa en better-toolkits: prácticas sueltas en
`shared/references/engineering-standards/` (CIS, TCC, DPC, PCH), records
hermanos en `shared/references/conventions/platform/` (`ci-workflows`,
`observability`) y skills transversales de assurance/app-gtm. No existe una
sección `[INF]` que diga, por tema, cuál es el baseline accionable de
infraestructura ni cómo se compone desde esos SSOT. Esta change crea esa
sección como records `platform/infrastructure/` que **referencian** el SSOT
existente por ruta, sin copiar su contenido, para que un revisor o un agente
pueda verificar un repo contra un checklist único por tema.

## What Changes

- Nuevo record-group `shared/references/conventions/platform/infrastructure/`
  con índice `README.md` y seis records baseline, todos con el molde
  `shared/conventions-record` (GOAL, SOURCES, RULES, COUNTEREXAMPLES, GATES,
  RECEIPT), checklist accionable y verificación dogfood concreta:
  - `iac-terraform-baseline.md`
  - `container-image-baseline.md`
  - `ci-pipeline-baseline.md` (extiende `platform/ci-workflows/`)
  - `observability-baseline.md` (extiende `platform/observability/`)
  - `secrets-runtime-baseline.md`
  - `environments-promotion.md`
- Registro del record-group en `shared/references/conventions/README.md`.
- Cross-link desde `shared/references/engineering-standards/index.md` hacia
  la nueva sección, sin renumerar las 45 prácticas ni editar CIS/TCC/DPC/PCH.
- `platform/infrastructure/` sumado como fuente 4 del protocolo
  `code-conventions-audit` de assurance (warn-no-block, sin cambiar su
  comportamiento de bloqueo).

## Capabilities

### New Capabilities

- `shared/infrastructure-conventions`: record-group `[INF]` de baselines de
  infraestructura por tema, con referencias por ruta al SSOT de
  `engineering-standards/` y a los records hermanos `ci-workflows` y
  `observability`, checklist accionable por record y gates dogfood concretos.

### Modified Capabilities

- (ninguna capability viva cambia su contrato; el protocolo de
  `code-conventions-audit` suma una fuente de reporte, sin alterar su
  invariante warn-no-block)

## Impact

- Paths tocados: `openspec/changes/add-infra-conventions-records/**`,
  `shared/references/conventions/platform/infrastructure/**`,
  `shared/references/conventions/README.md` (solo el registro),
  `shared/references/engineering-standards/index.md` (solo el cross-link),
  `toolkits/assurance-toolkit/references/conventions/code-conventions-audit/protocol.md`
  (solo la lista de fuentes).
- Non-goals: skills nuevas; bump en `marketplace.json` raíz (lo hace el
  controlador); editar el contenido de CIS/TCC/DPC/PCH; crear
  `_dogfood/infrastructure/` (follow-up fuera de esta change); comandos por
  proveedor cloud (los prefijos `aws-*`/`azure-*`/`google-*` son exclusivos
  de `well-architected-frameworks-toolkit`).
- Éxito verificable: `openspec validate add-infra-conventions-records` pasa;
  los seis records existen con todas las secciones `[R]` del molde; cada
  RULE traza a una fuente load-bearing citada por ruta; los links relativos
  nuevos resuelven; el audit lee la nueva fuente sin bloquear.
