# Evidence — add-infra-conventions-records

Rama: `feat/infra-conventions` (base `origin/dev` @ `39e7cbc8`). Sin push.
Commits de esta change: `2a116bee` (OpenSpec), `e01bb848` (records),
`8c72716e` (índices + audit), más este commit de evidencia.

## Archivos cambiados

OpenSpec (grupo 1):

- `openspec/changes/add-infra-conventions-records/.openspec.yaml`
- `openspec/changes/add-infra-conventions-records/proposal.md`
- `openspec/changes/add-infra-conventions-records/design.md`
- `openspec/changes/add-infra-conventions-records/tasks.md`
- `openspec/changes/add-infra-conventions-records/specs/shared/infrastructure-conventions/spec.md`

Records `[INF]` (grupo 2):

- `shared/references/conventions/platform/infrastructure/README.md` (índice)
- `shared/references/conventions/platform/infrastructure/iac-terraform-baseline.md`
- `shared/references/conventions/platform/infrastructure/container-image-baseline.md`
- `shared/references/conventions/platform/infrastructure/ci-pipeline-baseline.md`
- `shared/references/conventions/platform/infrastructure/observability-baseline.md`
- `shared/references/conventions/platform/infrastructure/secrets-runtime-baseline.md`
- `shared/references/conventions/platform/infrastructure/environments-promotion.md`

Índices y audit (grupo 3, solo lo pedido):

- `shared/references/conventions/README.md` (+1 fila de registro)
- `shared/references/engineering-standards/index.md` (solo cross-link `[INF]`; sin renumerar las 45 prácticas)
- `toolkits/assurance-toolkit/references/conventions/code-conventions-audit/protocol.md` (fuente 4: `platform/infrastructure/`)

Este archivo: `openspec/changes/add-infra-conventions-records/evidence/evidence-infra-conventions.md`.

## Comandos corridos y resultados

| Comando | Exit / resultado |
|---|---|
| `git status --short --branch` (inicial) | rama `feat/infra-conventions` @ `39e7cbc8` |
| `openspec validate add-infra-conventions-records` | exit 0 — `Change 'add-infra-conventions-records' is valid` (corrido 2 veces: tras crear artefactos y al cierre) |
| `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msgfile>` | exit 0 en los 3 mensajes de commit de los grupos 1-3 (y se re-validará el de evidencia) |
| `git commit -F <msgfile>` grupo 1 | exit 0 — `2a116bee`; hooks pre-commit en verde |
| `git commit -F <msgfile>` grupo 2 | exit 0 — `e01bb848`; hooks en verde |
| `git commit -F <msgfile>` grupo 3 (1er intento) | exit 1 — bloqueado por `check-prose-standards`: `index.md` 28 hard vs baseline 27. Sin bypass: se corrigió el `;` por `.` en la fuente (split de oración) |
| `python3 shared/references/asd-ste100/scripts/asd-ste100-lint.py --json <index.md>` | conteo 27 (= baseline) tras la corrección |
| `git commit -F <msgfile>` grupo 3 (2do intento) | exit 0 — `8c72716e`; hooks en verde |
| `python3 /tmp/opencode/verify_infra.py` | exit 0 — 6 records con secciones `[R]` + checklist + dogfood + traza RULE→SOURCE; 0 links rotos en 14 archivos reclamados |
| `python3 /tmp/opencode/nocopy.py` | exit 0 — 0 líneas verbatim copiadas desde CIS/TCC/DPC/PCH (96 líneas largas del SSOT comparadas) |
| `git grep -nE 'BEGIN [A-Z ]*PRIVATE KEY\|api[_-]?key[[:space:]]*[:=]' -- 'shared/references/conventions/platform/infrastructure/*.md'` | exit 1 (sin coincidencias, esperado) |

`verify_infra.py` y `nocopy.py` son scripts de verificación ad-hoc en
`/tmp/opencode/` (no versionados): el primero chequea secciones obligatorias
del molde, `parent: infrastructure`, referencias al SSOT por ruta, traza
RULE→SOURCE y resolución de links relativos; el segundo compara líneas
largas de los records contra CIS/TCC/DPC/PCH.

## Verificación ejecutada

- OpenSpec: `openspec validate add-infra-conventions-records` → válido (2 corridas).
- Molde `shared/conventions-record`: los 6 records tienen GOAL, SOURCES,
  RULES, BASELINE CHECKLIST, COUNTEREXAMPLES, GATES (con dogfood concreto) y
  RECEIPT en formato; `status: draft` declarado.
- SSOT por referencia: cada record cita rutas de
  `shared/references/engineering-standards/` y/o records hermanos
  (`platform/ci-workflows`, `platform/observability`); el chequeo de copia
  verbatim dio 0.
- Navegación: conventions README → grupo, engineering-standards index →
  cross-link `[INF]`, protocolo de audit con fuente 4 warn-no-block.
- Links relativos: 0 rotos en los 14 archivos reclamados revisados.

## Incertidumbres

- **Dogfood declarado, no ejecutado sobre un consumidor.** Cada record
  declara su gate dogfood concreto (fmt/validate/plan, build+scan, corrida
  de pipeline, señal recibida en collector, ausencia de dummy en logs,
  promoción por digest), pero en esta change no se corrió contra un repo
  consumidor Terraform/contenedor/collector real; por eso los seis records
  quedan `draft`. La verificación ejecutada acá es documental (OpenSpec,
  secciones, links, no-copia).
- **`_dogfood/infrastructure/` fuera de alcance.** El macro-plan Fase 6.0
  lista un hello-service bajo `_dogfood/infrastructure/`, pero el contrato
  de esta tarea reclama solo los paths listados y excluye ese árbol: queda
  como follow-up para la primera adopción real.
- **§2 del macro-plan sin regla `[INF]` explícita.** La regla `[INF]`
  vive en Fase 6.0 (§5); §6.4 (regla de vendoring BSL-1.1) se aplicó como
  "referenciar por ruta, no vendorar texto ajeno": esta change no vendoriza
  material de terceros.
- **Primer intento de shell bloqueado por el guard de stderr**
  (redirección de stderr a null prohibida por la política StS); se
  re-corrió canalizando la salida a un archivo de log, sin pérdida de
  evidencia.
- **Falso positivo inicial del verificador**: el regex RULE→SOURCE no
  cruzaba líneas (las flechas quedan al final del renglón envuelto); se
  corrigió el script y dio verde sin tocar los records.
