# Tasks — add-infra-conventions-records

## 1. Artefactos OpenSpec

- [x] 1.1 Crear `openspec/changes/add-infra-conventions-records/` con `.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md` y delta `specs/shared/infrastructure-conventions/spec.md`
- [x] 1.2 Correr `openspec validate add-infra-conventions-records` y verificar exit 0

## 2. Records platform/infrastructure

- [x] 2.1 Crear índice `shared/references/conventions/platform/infrastructure/README.md` (composición del grupo, SSOT referenciado, orden de adopción)
- [x] 2.2 Crear `iac-terraform-baseline.md` con molde completo, checklist y dogfood `fmt/validate/plan`
- [x] 2.3 Crear `container-image-baseline.md` con molde completo, checklist y dogfood build/scan
- [x] 2.4 Crear `ci-pipeline-baseline.md` con molde completo, checklist y dogfood de corrida de pipeline
- [x] 2.5 Crear `observability-baseline.md` con molde completo, checklist y dogfood de señal recibida
- [x] 2.6 Crear `secrets-runtime-baseline.md` con molde completo, checklist y dogfood de ausencia de secretos
- [x] 2.7 Crear `environments-promotion.md` con molde completo, checklist y dogfood de promoción del mismo artefacto

## 3. Índices y fuente del audit

- [x] 3.1 Agregar el registro `platform/infrastructure` en `shared/references/conventions/README.md`
- [x] 3.2 Agregar solo el cross-link a la sección `[INF]` en `shared/references/engineering-standards/index.md`
- [x] 3.3 Sumar `platform/infrastructure/` como fuente 4 en `toolkits/assurance-toolkit/references/conventions/code-conventions-audit/protocol.md`

## 4. Verificación y evidencia

- [x] 4.1 Verificar secciones `[R]` del molde y resolución de links relativos en los paths reclamados, con salida asentada en la evidencia
- [x] 4.2 Escribir `evidence/evidence-infra-conventions.md` con archivos cambiados, comandos corridos con exit/resultados, verificación ejecutada e incertidumbres
- [x] 4.3 Commits en grupos lógicos con mensajes validados por `prose_gate.py commit-msg`, staging solo por paths reclamados, sin push
- [x] 4.4 Borrar `subordinate-infra-conventions.md` antes del último commit y verificar `git status` limpio
