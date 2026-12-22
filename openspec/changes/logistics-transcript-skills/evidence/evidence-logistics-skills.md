# Evidence — logistics-transcript-skills

## Resultado

Se crean las 11 skills de Fase 1. Cada skill tiene shim SSS y protocolo. El catálogo del toolkit lista las 11 carpetas nuevas. No se hizo push. La rama queda local en este worktree.

## Archivos cambiados

OpenSpec (este change):

- `openspec/changes/logistics-transcript-skills/proposal.md`
- `openspec/changes/logistics-transcript-skills/design.md`
- `openspec/changes/logistics-transcript-skills/tasks.md`
- `openspec/changes/logistics-transcript-skills/specs/logistics-transcript-skills/spec.md`
- `openspec/changes/logistics-transcript-skills/evidence/evidence-logistics-skills.md` (este archivo)

Skills y protocolos nuevos (par shim + protocolo por slug):

- `warehouse-operate-storage` [WHM]
- `warehouse-reconcile-receipts` [WHM·REC]
- `inventory-classify-abc` [INV·ABC]
- `inventory-count-cycle` [INV·CYC]
- `inventory-analyze-turnover` [INV·TRN]
- `transport-plan-routes` [TRN·RTE]
- `freight-calculate-costs` [TRN·FRT]
- `fleet-monitor-kpis` [TRN·FLT]
- `logistics-map-value-stream` [LEAN·VSM]
- `logistics-audit-reverse` [LEAN·REV]
- `transport-measure-kpis` [KPI]

Catálogo:

- `toolkits/logistics-toolkit/package.json` — solo cambia la lista `skills`. No cambia ningún otro campo.

Total al commit 4: 27 archivos en el diff contra `origin/dev`. Este commit de evidencia suma 1 archivo nuevo y el cierre de tareas.

## Commits (grupos lógicos, rama `feat/logistics-transcript-skills`)

| Commit | Mensaje | Contenido |
|---|---|---|
| `73747373` | `docs(logistics-toolkit): add transcript skills openspec change` | proposal/design/tasks/spec |
| `74c2d9b5` | `feat(logistics-toolkit): add warehouse and inventory skills` | 5 skills + catálogo parcial |
| `4a636fd3` | `feat(logistics-toolkit): add transport and freight skills` | 4 skills + catálogo parcial |
| `d6e9d17d` | `feat(logistics-toolkit): add lean logistics skills` | 2 skills + catálogo + fixes de prosa en protocolos previos |
| (este) | `docs(logistics-toolkit): add transcript skills evidence` | evidencia + cierre de tareas |

Staging siempre por rutas reclamadas. Nunca se usó `git add -A`. El archivo `subordinate-logistics-skills.md` se borró antes de este commit. Era un archivo ignorado por git (`.gitignore: subordinate-*.md`). Por eso su borrado no aparece en `git status`.

## Comandos corridos y resultados

Lectura y verificación de fuentes:

- Lectura de macro-plan §5 Fase 1 y §11 completo. OK.
- Lectura del patrón SSS `logistics-supply-chain` (shim + protocolo). OK.
- Sondas Python sobre SRT en `/tmp/opencode/yt/subs/` para `YmG9MxCfdmM`, `coceRUnQW8w`, `NqIVRKitMYw`, `CGELh2yXKzA`, `fotRYY5cPvM`, `_1imp-92Zbk`, `XSKLHTkH2Mw`, `quNqb4NzBIw`. Salida guardada en `/tmp/opencode/srt-probe.log` y `/tmp/opencode/srt-probe2.log`. Confirmó timestamps de §11 (KPI 43:00, cubicación 60:57, fletes 0:53/19:03, VSM 17:00) y halló `rotación` en `YmG9MxCfdmM` 49:21 y `logística inversa` en `fotRYY5cPvM` 58:51. También confirmó cero hits para `conteo cíclico` en los 13 SRT.

Validación de mensajes CvC (antes de cada commit):

- `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msgfile>` → exit 0 en los 4 mensajes de commits 1–4. El mensaje del commit 5 se validó igual antes de commitear.

Gates de catálogo y SSS (estado inicial, antes de crear skills):

- `python3 .github/scripts/check-skills-catalog.py` → exit 0, `skills catalog OK (25 units)`.
- `python3 .github/scripts/check-sss-shims.py` → exit 0, `562 skills, 0 new violation(s)`.

Gates tras cada grupo (extracto):

- Tras grupo warehouse/inventory: SSS → exit 0, `567 skills, 0 new violation(s)`. Catálogo → exit 0.
- Tras grupo transport: SSS → exit 0, `571 skills, 0 new violation(s)`. Catálogo → exit 0.
- Tras grupo lean: SSS → exit 0, `573 skills, 0 new violation(s)`. Catálogo → exit 0.

Hooks de commit (pre-commit + commit-msg + post-commit): pasaron en los 4 commits. Incluye sync de marketplace, MCP status, catálogo, SSS y prosa CvC.

## Verificación ejecutada (final)

- `python3 .github/scripts/check-sss-shims.py` → exit 0. Salida: `573 skills, 0 new violation(s), 0 baselined, 0 stale baseline entr(ies) fixable`. Los 11 shims nuevos no entraron a la baseline.
- `python3 .github/scripts/check-skills-catalog.py` → exit 0. Salida: `skills catalog OK (25 units)`.
- Auditoría propia en Python sobre los 11 slugs → exit 0, `FAILS: none`. Controló por slug: existe protocolo, existe shim, cita con id de video (`<id>` entre backticks), cita con timestamp `mm:ss`, `name` del frontmatter igual a la carpeta. Salida en `/tmp/opencode/audit11.log`.
- La misma auditoría comparó catálogo contra carpetas en disco: `catalog_eq_folders: True`. Las 14 carpetas del toolkit (3 previas + 11 nuevas) coinciden con las 14 entradas del catálogo.
- `python3 -c json.load(package.json)` → JSON válido.
- Prosa ASD-STE100 en markdown: `prose_gate.py markdown <protocol>` sobre los 11 protocolos → exit 0 en los 11 (`prose_pass:11/11`). La primera corrida tuvo 8 archivos con hallazgos (sinónimos `verify/check`, `validate/check`, `confirm/check`, `repair/fix` y punto y coma). Se corrigió la fuente en cada caso y se re-corrió hasta verde. Detalle del último hallazgo: la palabra `fixed` disparaba la regla de sinónimo contra `repairs`; se reemplazó por `set`/`per-period`.
- Nota: el gate de prosa en markdown no corre sobre estas rutas en pre-commit. Se ejecutó igual como verificación extra. El protocolo preexistente `logistics-supply-chain` no pasa ese gate (2 frases largas). No se tocó: está fuera de alcance.

## Incertidumbres

- Transcripts no descargados: en `/tmp/opencode/yt/subs/` solo existen 8 SRT con `.es.srt` (7 de logística + `quNqb4NzBIw` de planificación). Los ítems PL1#7, PL1#8, PL1#9, PL1#10, PL1#11, PL1#12, PL1#13, PL1#17, PL1#18, PL1#19 y PL1#29 solo tienen entrada de catálogo en macro-plan §5. Cuatro protocolos llevan nota de brecha de fuente: `inventory-count-cycle`, `fleet-monitor-kpis`, `logistics-audit-reverse` y `transport-measure-kpis`. Esos protocolos no inventan timestamps. Apoyan el método en el transcript verificado más cercano y marcan fórmulas derivadas como tales.
- Los subtítulos son reconocimiento automático de voz. Pueden tener errores de transcripción. Cada afirmación clave cita id + timestamp para que el lector pueda contrastar el SRT crudo.
- El bump de versión quedó fuera de este change por contrato: no se tocó `marketplace.json` raíz, ni `plugin.json`, ni el campo `version` de `package.json`. El gate pre-push del repo exigirá ese bump antes de pushear. El integrador debe correrlo en el paso de integración. Dato previo, no introducido acá: `package.json` dice 0.1.8 y `plugin.json`/`marketplace.json` dicen 0.2.2.
- Los slugs de Fase 2 (`production-plan-master`, `demand-forecast-plan`, `costing-process-orders`, etc.) se citan solo como referencias planificadas. Hoy no existen en el repo. Los protocolos lo marcan explícitamente.
- No se ejecutó ningún smoke contra un WMS, una planilla real de usuario ni un sistema de flota. Las skills son protocolos para el agente: piden datos, no los inventan, y dejan la ejecución física en manos humanas.
