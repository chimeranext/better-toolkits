# Evidencia — pcbcraft-eda-ops (Wave 2-F)

## Contrato ejecutado

- Contrato: `subordinate-pcbcraft-eda.md` (leído completo, 40 líneas).
  Implementador único, sin subagentes, modo directo. Sin push.
- Worktree: `/home/kvttvrsis/Documentos/GitHub/chimeranext/better-toolkits/.agents/worktrees/pcbcraft-eda`
- Rama: `feat/pcbcraft-eda-ops`, base `origin/dev` @ `39e7cbc8` (verificado con `git log --oneline -5` y `git branch --show-current`).
- Objetivo: skills de operación EDA con PCBCraft (línea MIT/Apache, vía
  `pcbcraft-cli mcp`) en `schematics-pcb-design-toolkit`, sobre la skill
  existente `schematics-pcb-design`. Línea `pcbcraft-gpl` excluida.

## Resultado resumido

| Grupo | Estado |
|---|---|
| OpenSpec change (proposal/design/tasks/specs) | Commiteado: `bbf4782b` |
| Protocolos + shims SSS (2 skills) | Escritos y staged. Commit bloqueado solo por `skills-catalog-check` (ver BLOCKED) |
| Evidencia (este archivo) | Escrita. Su commit comparte el mismo bloqueo de catálogo |
| Smoke con binario real | **Pendiente declarado**: `pcbcraft-cli` ausente en esta máquina |
| Push | No realizado, por contrato |

**BLOCKED (alcance):** el hook `skills-catalog-check` exige listar las dos
skills nuevas en `toolkits/schematics-pcb-design-toolkit/package.json`.
Ese archivo está fuera del alcance reclamado (el catálogo lo integra el
controlador). No se editó ni se bypasseó el hook. Tras la integración del
catálogo por el controlador, los commits pendientes pasan sin cambios de
contenido (ver «Integración pendiente del controlador»).

## Archivos creados (solo rutas reclamadas)

Commiteados en `bbf4782b`:

- `openspec/changes/pcbcraft-eda-ops/.openspec.yaml`
- `openspec/changes/pcbcraft-eda-ops/proposal.md`
- `openspec/changes/pcbcraft-eda-ops/design.md`
- `openspec/changes/pcbcraft-eda-ops/tasks.md`
- `openspec/changes/pcbcraft-eda-ops/specs/pcbcraft-eda-ops/spec.md`

Escritos y staged, commit bloqueado por catálogo:

- `toolkits/schematics-pcb-design-toolkit/references/pcbcraft-design-board/protocol.md` (363 líneas)
- `toolkits/schematics-pcb-design-toolkit/references/pcbcraft-export-manufacturing/protocol.md` (389 líneas)
- `toolkits/schematics-pcb-design-toolkit/skills/pcbcraft-design-board/SKILL.md` (shim SSS)
- `toolkits/schematics-pcb-design-toolkit/skills/pcbcraft-export-manufacturing/SKILL.md` (shim SSS)

Este archivo:

- `openspec/changes/pcbcraft-eda-ops/evidence/evidence-pcbcraft-eda.md`

No tocados, fuera de alcance: `package.json` del toolkit, `marketplace.json`
raíz, `plugin.json`, todo el árbol `skills/`/`references/` preexistente.

## Fuentes leídas

Macro-plan (`~/Escritorio/MACRO-PLAN-puestos-bots-y-toolkits.md`):

- §2 [PCB] líneas 171–174: skills nuevas sobre `schematics-pcb-design`, línea GPL excluida.
- §5 Fase 2C líneas 381–425: change `pcbcraft-eda-ops`, split design/export, verificación contra binario real.
- §6.4 líneas 736–754: regla BSL-1.1, operar/referenciar GPL sin vendorar, vía MIT/Apache.
- §12.2 líneas 2057–2067: navegación `docs/automation/`, `docs/book/`, `docs/capabilities/`, modo `pcbcraft-cli mcp`, import KiCad 6–10, exclusión `pcbcraft-gpl`.

Upstream `tangency-labs/pcbcraft` rama `main`, vía raw GitHub
(`https://raw.githubusercontent.com/tangency-labs/pcbcraft/main/<ruta>`),
fetch el 2026-12-15:

- `README.md` (tabla «What you can do today», «Not there yet», licencia MIT OR Apache-2.0, crates `mcp`/`kicad`)
- `docs/automation/command-api.md` (catálogo, `command_api_version` 3 al fetch, pin de versión, códigos de error)
- `docs/automation/board-commands.md` (setup, reglas, origen de placement, perfiles, `check_assembly`)
- `docs/automation/part-commands.md` (asignación de footprint vía `part.set_fields`, `part.inspect_fields`)
- `docs/automation/headless-mcp.md` (sesiones headless/read-only, `check_design`, routing, save)
- `docs/automation/ui-automation.md` (automatización `ui.*` solo live)
- `docs/capabilities/manufacturing.md` (superficie de fabricación/BOM/variantes)
- `docs/capabilities/projects.md` (import KiCad 6–10, proyectos)
- `docs/mcp.md` (live vs headless, discovery, guía `pcbcraft://guides/schematic-to-pcb`)
- `docs/pcb-layout-workflow.md` (flujo setup → Update PCB → outline → routing → DRC → export)
- `docs/pcb/single-board-update.md` (sync revisado: preview/apply/cancel, baseline)
- `docs/schematic/kicad-import.md` (rutas de import, exact-or-refused, límites)
- `docs/manufacturing/fabrication-mcp.md` (`export_fabrication`, `check_fabrication_connectivity`)
- `docs/manufacturing/bom-and-placement.md` (BOM, placement, variantes, perfiles, MCP)
- `docs/manufacturing/assembly-drawings.md` (`export_assembly_drawing`)
- `docs/manufacturing/fabrication-profile-check.md` (`check_capability`)
- `docs/book/SUMMARY.md` y `docs/book/introduction.md` (índice de flujos del book, vía API de GitHub `contents/docs/book`)

Repo pcbcraft-gpl: **no se consultó** (excluido por contrato y por §6.4).

Local, antes de escribir:

- `toolkits/schematics-pcb-design-toolkit/skills/schematics-pcb-design/SKILL.md` y su `references/schematics-pcb-design/protocol.md` (patrón SSS y tono del toolkit).
- `openspec/changes/add-gwscli-shared-skills/` completo (ejemplo reciente de proposal/design/tasks/spec + `.openspec.yaml`, slugs sin fecha como este change).
- `openspec/specs/schematics-pcb-design/spec.md` (capability viva, sin modificar).
- `.github/scripts/check-skills-catalog.py` y `check-sss-shims.py` (fuente de los gates que luego corrí).
- `.pre-commit-config.yaml` (hooks que corren en cada commit).

## Comandos corridos y resultados

Baseline (antes de crear archivos), todo verde:

- `python3 .github/scripts/check-skills-catalog.py` → `skills catalog OK (25 units)`, exit 0.
- `python3 .github/scripts/check-sss-shims.py` → `0 new violation(s)`, exit 0.
- `bash shared/bootstrap/scripts/sync-better-profile.sh --check --quiet` → exit 0.
- `python3 .github/scripts/marketplace_versioning.py check --range origin/main..HEAD` → exit 0.
- `bash shared/scripts/check-mcp-status.sh` → exit 0 (probes OK, aviso no fatal de auth en `opencode_console`).
- `command -v pcbcraft-cli` / `command -v pcbcraft` → sin ruta (ambos ausentes). `command -v cargo` → presente. Este hecho directo fundamenta el smoke pendiente.

Escritura y validación de contenido:

- Cobertura por regex sobre ambos protocolos (sync `preview_update`/`apply_update`, asignación, `plan_route`/`add_tracks`, `check_design`, `run_erc`, Gerber, BOM, placement/assembly, import KiCad, live vs headless, read-only, `expected_revision`, códigos de error, «Smoke status: pending», exclusión GPL, citas por ruta upstream). Resultado: los seis temas del criterio de aceptación están cubiertos entre ambos protocolos. Gerber/BOM viven en el protocolo de export y el sync literal se nombró también en su gate 3 de precondiciones.
- `python3 shared/scripts/lint/detect_code_smells.py <8 archivos nuevos>` → `0 finding(s), 0 HARD`, exit 0.
- `python3 .github/scripts/check-sss-shims.py` (después) → `564 skills, 0 new violation(s)`, exit 0. Los dos shims cumplen la forma SSS exacta (título + párrafo puntero con link y `(protocol SSOT)`).
- `python3 .github/scripts/check-skills-catalog.py` (después) → exit 1 con drift limitado a una línea: los dos nombres nuevos en `schematics-pcb-design-toolkit`. Sin otro drift.
- `prose_gate.py markdown` sobre ambos protocolos → exit 2 (5 y 7 findings hard: frases largas y rotación de sinónimos). Informativo: ese gate de prosa solo aplica por hook a `shared/references/engineering-standards/*.md` (verificado en la fuente de `check-prose-standards.py`). Los protocolos del toolkit no están bajo ese gate y el contrato solo exige validación `commit-msg`.

Commits (staging solo por rutas reclamadas, nunca `git add -A`):

1. `prose_gate.py commit-msg` sobre el mensaje 1 → exit 0.
   `git commit -F` del grupo OpenSpec → **éxito**: `bbf4782b`
   `docs(schematics-pcb-design-toolkit): add pcbcraft-eda-ops openspec change`
   (5 archivos, hooks pre-commit todos Passed, `git status` limpio tras el commit).
2. `prose_gate.py commit-msg` sobre el mensaje 2 → exit 0.
   `git commit -F` del grupo skills+protocolos → **bloqueado, exit 1**, únicamente por:
   `skills-catalog-check` → `missing_in_catalog=['pcbcraft-design-board', 'pcbcraft-export-manufacturing'] not_on_disk=[]`.
   Todos los demás hooks del commit pasaron, incluido code-smells sobre lo staged, SSS y marketplace sync sin modificaciones. Los 4 archivos quedaron staged (`A` en `git status`), sin commitear.
3. Intento de commit de esta evidencia: ver la sección «Intento final» al pie de este archivo (se completa tras correrlo, sin cambiar el resto del texto).

El archivo `subordinate-pcbcraft-eda.md` se borra de esta copia de trabajo
antes del último intento de commit, como ordena el contrato. Es untracked e
ignorado (`.gitignore:67:subordinate-*.md`), nunca staged.

No se hizo push. No se abrió PR. No se editaron hooks ni se usó `--no-verify`.

## Verificación

- Forma SSS de ambos shims: PASS por `check-sss-shims.py` (0 violaciones nuevas sobre 564 skills).
- Cobertura de los seis temas del criterio de aceptación: PASS por inspección con regex y por relectura de ambos protocolos contra las rutas upstream citadas.
- Boundary GPL: PASS por inspección. `pcbcraft-gpl` aparece solo en frases de exclusión. Ningún repo GPL fue fetcheado. Ningún código upstream vendorado.
- Mensajes de commit: PASS por `prose_gate.py commit-msg` (ambos, exit 0) antes de cada intento.
- Catálogo de skills: FAIL esperado y acotado (solo los 2 nombres nuevos). Es el ítem BLOCKED de arriba.
- Smoke E2E con binario: NO EJECUTADO. Ver pendiente.

## Pendiente declarado (no afirmado como hecho)

1. **Smoke con `pcbcraft-cli` real.** El binario no existe en esta máquina
   (probado con `command -v`). Ningún paso de los protocolos afirma una
   ejecución local. El primer operador debe: construir o instalar
   `pcbcraft-cli`, correr descubrimiento read-only en sesión headless
   (`list_commands`, `inspect_project`) sobre un ejemplo bundled
   (dual-LED o sensor-node), y registrar el resultado antes de llamar
   verificado a cualquier flujo de edición o export (tarea 5.1/5.2 de
   `tasks.md`).
2. **Integración de catálogo del controlador (bloquea los commits 2+).**
   Pasos exactos, fuera de mi alcance reclamado:
   - Listar `pcbcraft-design-board` y `pcbcraft-export-manufacturing` en
     `toolkits/schematics-pcb-design-toolkit/package.json` (`skills[0].skills`).
   - Bump de versión según `AGENTS.md` (toolkit `package.json`,
     `toolkits/schematics-pcb-design-toolkit/.claude-plugin/plugin.json`, y
     `marketplace.json` raíz) en el mismo cambio integrado. Estado actual
     verificado: `package.json` en `0.1.8`, `plugin.json` en `0.2.1`. El
     bump sale de skills nuevas (feature) y sigue la regla de versiones del
     repo; el número concreto lo fija la integración del controlador.
   - Re-correr `check-skills-catalog.py` y el check de marketplace de
     pre-push sobre el árbol integrado (tarea 4.1/4.2 de `tasks.md`).
   - Commitear los 4 archivos ya staged y esta evidencia con los mensajes
     ya validados por `prose_gate.py` (mensaje 2 en el historial de esta
     sesión, texto reproducido en el resumen final del operador).

## Incertidumbres

- **Deriva upstream:** PCBCraft se declara en desarrollo temprano. El
  `command_api_version` 3 y los nombres de comandos citados son el estado de
  `main` al fetch (2026-12-15). Por eso ambos protocolos enseñan discovery
  en runtime y tratan el catálogo vivo como contrato. Un quoting de
  parámetro podría diferir en la primera corrida real y requerir ajuste
  fino tras el smoke.
- **Parámetros no ejercitados:** cada comando fue contrastado contra la
  documentación upstream, no contra una sesión real. Riesgo residual
  concentrado en payloads complejos (perfiles de assembly, configuración
  de recipe, overrides de variantes), que los protocolos describen con el
  nivel de detalle que upstream publica y derivan al schema vivo.
- **Import KiCad:** los límites y rechazos citados salen de
  `docs/schematic/kicad-import.md`. No se importó ningún proyecto real.
- **Verificación de conectividad:** el propio upstream declara límites del
  chequeo de archivos (sin prueba de revisión fuente, plated holes como
  through holes). El protocolo de export los convierte en caveats
  obligatorios de handoff en vez de ocultarlos.
- **Gate de prosa Markdown:** ambos protocolos tienen findings STE hard
  informativos (frases largas, sinónimos). No bloquean commits en estas
  rutas. Se dejan documentados en vez de reescribir prosa operativa por
  completo, porque el contrato solo exige el gate `commit-msg`.

## Intento final

- Mensaje 3 validado con `prose_gate.py commit-msg` → exit 0.
- `subordinate-pcbcraft-eda.md` borrado de esta copia de trabajo antes del
  intento, como ordena el contrato. Nunca fue staged.
- Staging solo de esta evidencia con `git add <ruta reclamada>`. El staging
  previo de los 4 archivos de skills/protocolos seguía intacto.
- `git commit -F` → **bloqueado, exit 1**, por el mismo hook y la misma
  línea de drift que en el intento 2. Todos los demás hooks pasaron.
- Agregado posterior: esta sección «Intento final» se escribió después del
  intento 3 y quedó re-staged (solo esta ruta) para que el commit del
  controlador, tras integrar el catálogo, incluya el resultado completo.
  No se reintentó el commit tras este agregado porque el bloqueo es
  determinístico (mismo hook, misma línea) y el árbol staged ya prueba el
  estado final.
- Estado de `git status --short` al cierre: 5 archivos en `A` (4 de
  skills/protocolos + esta evidencia), ningún otro cambio, ningún push.
  Rama local: `feat/pcbcraft-eda-ops` con 1 commit propio (`bbf4782b`)
  sobre `39e7cbc8`.
