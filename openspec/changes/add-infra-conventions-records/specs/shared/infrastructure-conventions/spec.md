# Spec Delta — shared/infrastructure-conventions

## Purpose

Record-group `[INF]` de baselines de infraestructura en
`shared/references/conventions/platform/infrastructure/`: un índice y seis
records por tema, compuestos desde el SSOT de `engineering-standards/` por
referencia de ruta, sin duplicarlo.

## ADDED Requirements

### Requirement: Grupo de records por tema con índice

El sistema SHALL alojar la convención infra en
`shared/references/conventions/platform/infrastructure/` con un `README.md`
índice del record-group y un record por tema: `iac-terraform-baseline`,
`container-image-baseline`, `ci-pipeline-baseline`,
`observability-baseline`, `secrets-runtime-baseline` y
`environments-promotion`. Cada record SHALL usar el molde
`shared/conventions-record` (cabecera versionada, GOAL, SOURCES, RULES,
COUNTEREXAMPLES, GATES, RECEIPT).

#### Scenario: Revisor encuentra el baseline de un tema

- **WHEN** un revisor necesita el baseline de secretos en runtime
- **THEN** lo encuentra en `platform/infrastructure/secrets-runtime-baseline.md` desde el índice del grupo

#### Scenario: Record sin sección requerida no sale de draft

- **WHEN** un record carece de una sección `[R]` del molde
- **THEN** su `status` permanece `draft` y la revisión lo devuelve

### Requirement: SSOT referenciado por ruta, nunca copiado

Cada record SHALL citar el SSOT existente por ruta monorepo-relativa
(`shared/references/engineering-standards/ci-security-standards.md`,
`toolchain-local-ci-consistency.md`, `dependency-caching.md`,
`pre-commit-hooks.md`, y los records hermanos `platform/ci-workflows/` y
`platform/observability/`) y SHALL NOT copiar el texto de esas prácticas.

#### Scenario: Cambio en el SSOT se propaga por referencia

- **WHEN** `ci-security-standards.md` cambia un gate
- **THEN** el record `[INF]` que lo cita refleja el cambio sin edición propia, porque solo contiene la ruta

### Requirement: Checklist accionable y dogfood concreto por record

Cada record SHALL incluir un checklist accionable derivado de sus RULES y
una verificación tipo dogfood concreta (comando exacto o chequeo observable
sobre un repo consumidor) en su sección GATES.

#### Scenario: Adopción verificable sin interpretar prosa

- **WHEN** un equipo adopta `container-image-baseline`
- **THEN** puede marcar cada ítem del checklist y correr el gate declarado (build + scan) para cerrar la adopción

### Requirement: El audit consume el grupo sin bloquear

El protocolo `code-conventions-audit` SHALL listar
`shared/references/conventions/platform/infrastructure/` entre sus fuentes
de reporte y SHALL mantener su invariante warn-no-block.

#### Scenario: Hallazgo `[INF]` se registra, no bloquea

- **WHEN** el reporte detecta un desvío contra un baseline `[INF]`
- **THEN** lo asienta como `warn` en el log de auditoría y no impide el merge

### Requirement: Índices apuntan a la sección sin renumerar

`shared/references/conventions/README.md` SHALL registrar el record-group y
`shared/references/engineering-standards/index.md` SHALL enlazarlo como
cross-link, sin alterar el conteo de prácticas ni el contenido de
CIS/TCC/DPC/PCH.

#### Scenario: Navegación desde ambos índices

- **WHEN** un agente parte de engineering-standards o de conventions
- **THEN** llega a `platform/infrastructure/README.md` en un salto, sin que ninguna práctica haya cambiado de número
