# Evidence — add-software-frameworks-toolkit

Rama: `feat/software-frameworks-toolkit` (base `origin/dev` @ `39e7cbc8`).
Sin push. Commits de esta change: `907cbc5d` (plan OpenSpec), `a9ea4d09`
(toolkit + skills), más este commit de evidencia.

## Archivos cambiados

OpenSpec (grupo 1):

- `openspec/changes/add-software-frameworks-toolkit/.openspec.yaml`
- `openspec/changes/add-software-frameworks-toolkit/proposal.md`
- `openspec/changes/add-software-frameworks-toolkit/design.md`
- `openspec/changes/add-software-frameworks-toolkit/tasks.md`
- `openspec/changes/add-software-frameworks-toolkit/specs/software-frameworks-toolkit/spec.md`

Toolkit (grupo 2):

- `toolkits/software-frameworks-toolkit/.claude-plugin/plugin.json` (0.1.0)
- `toolkits/software-frameworks-toolkit/package.json` (catálogo de las 6 skills)
- `toolkits/software-frameworks-toolkit/README.md` (frontera make-no-mistakes / WAF / assurance / app-gtm)
- `toolkits/software-frameworks-toolkit/skills/{node-build-api,node-deploy-serverless,reactnative-build-app,dotnet-build-api,dotnet-build-frontend,webflow-build-site}/SKILL.md` (shims SSS)
- `toolkits/software-frameworks-toolkit/references/{mismos 6 slugs}/protocol.md`

Este archivo: `openspec/changes/add-software-frameworks-toolkit/evidence/evidence-software-frameworks.md`.

Fuera del alcance reclamado no se tocó nada: sin `marketplace.json` raíz, sin
`package.json` de otros toolkits, sin skills IoT ni por proveedor. Staging
solo por paths reclamados (nunca `git add -A`).

## Comandos corridos y resultados

| Comando | Exit / resultado |
|---|---|
| `git status --short --branch` (inicial) y `git log --oneline -3` | rama `feat/software-frameworks-toolkit` @ `39e7cbc8`, árbol limpio salvo el subordinate (ignorado por `.gitignore:67` `subordinate-*.md`) |
| `python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/software-frameworks-toolkit/skills` | exit 0 — `OK: 6 skills validated` |
| `python3 .github/scripts/check-sss-shims.py` | exit 0 — `568 skills, 0 new violation(s)` |
| `python3 .github/scripts/check-skills-catalog.py` | exit 0 — `skills catalog OK (26 units)` |
| `openspec validate add-software-frameworks-toolkit` | exit 0 — `Change 'add-software-frameworks-toolkit' is valid` (corrido antes de los commits y re-corrido al cierre) |
| parse JSON de `plugin.json` y `package.json` | exit 0 — ambos `software-frameworks-toolkit` `0.1.0` |
| `node --version` / `tsc --version` | `v26.8.2` / `Version 5.9.3` (la versión de tsc medida en el record `[COD]` typescript) |
| `dotnet --info` | exit 255 — stub snap sin SDK: intenta descargar el SDK y exige `sudo` sin terminal; no hay SDK .NET ejecutable en este entorno |
| smoke efímero de gate-shape en `/tmp/opencode/sf-node-smoke/` (fuera del repo, no versionado): `tsc --noEmit -p tsconfig.json` (strict), `tsc -p tsconfig.json`, `node dist/main.js` | exit 0 en los tres; salida `{"status":"ok","service":"sf-smoke"}`. Alcance exacto: compilación strict y corrida de una función pura de salud; **no** es una API HTTP scaffolded, **no** prueba lockfile/paquete, **no** es dogfood de `node-build-api` ni despliegue alguno |
| `python3 /tmp/opencode/verify_sf.py` (ad-hoc, no versionado) | exit 0 — 6 protocolos citan su `[COD]` y su `[INF]` primario por ruta, declaran smoke pendiente y secciones Frontier/Procedure/Gates/Guardrails/Evidence; catálogo = carpetas en disco; 0 carpetas con prefijo `aws-`/`azure-`/`google-`; 0 links relativos rotos en los `.md` reclamados; 0 textos con forma de secreto; las 7 rutas `[INF]` citadas existen en el worktree hermano de Wave 1-A |
| `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msgfile>` | exit 0 en los 3 mensajes (plan, toolkit, evidencia) |
| `git commit -F <msgfile>` grupo 1 | exit 0 — `907cbc5d`; hooks pre/commit-msg en verde (marketplace sync, MCP status, catálogo, SSS, prosa) |
| `git commit -F <msgfile>` grupo 2 | exit 0 — `a9ea4d09`; hooks en verde, sin bypass |

`verify_sf.py` y el smoke efímero viven en `/tmp/opencode/` (no versionados):
el verificador cruza carpetas↔catálogo↔plugin, citas `[COD]`/`[INF]` por
slug, secciones obligatorias del protocolo, declaración de smoke, prefijos
de proveedor prohibidos, resolución de links relativos y existencia de los
records `[INF]` en `../infra-conventions/...` (solo lectura).

## Verificación ejecutada

- OpenSpec: `openspec validate add-software-frameworks-toolkit` → válido.
- Skills: `validate-skills.py` (6 OK), `check-sss-shims.py` (0 violaciones
  nuevas en 568), `check-skills-catalog.py` (26 units OK) — corridos
  directo y de nuevo vía hooks en ambos commits.
- Namespace: ninguna carpeta de skill empieza con `aws-`/`azure-`/`google-`;
  el despliegue serverless nombra el patrón y deja el proveedor como input
  de la IaC del repo (revisión WAF por puntero).
- Citas: cada protocolo cita su record `[COD]`
  (`language/typescript/README.md` o `language/csharp/README.md`) y al
  menos un baseline `[INF]` por ruta, y deriva sus gates de esos records
  sin copiar su texto.
- Toolchain real presente: `node` v26.8.2 y `tsc` 5.9.3 ejecutables;
  `dotnet` no ejecutable (exit 255, stub snap).

## Smoke por skill (declarado, no afirmado)

| Skill | Estado |
|---|---|
| `node-build-api` | **Pendiente.** Sin API scaffolded ni corrida contra un repo consumidor; solo el gate-shape efímero de arriba (tsc strict + node), que no cuenta como dogfood del stack |
| `node-deploy-serverless` | **Pendiente.** Ningún despliegue ejecutado; ningún plan/apply existe |
| `reactnative-build-app` | **Pendiente.** Sin bundle JS, sin build nativo, sin device/emulador |
| `dotnet-build-api` | **Pendiente.** Sin SDK .NET en el entorno (exit 255); restore/build/test/probe no corridos |
| `dotnet-build-frontend` | **Pendiente.** Ídem `dotnet-build-api`; además sin workloads MAUI |
| `webflow-build-site` | **Pendiente.** Sin acceso a workspace de Webflow; ningún sitio construido ni publicado |

Ningún puesto del macro-plan §3 pasa a "cubierto" por esta change: los
puestos 1, 17, 26, 27 y 29 quedan Parcial con las skills nombradas, a la
espera del hello-service/dogfood por stack que cada protocolo declara.

## Incertidumbres

- **Dependencia `[INF]` de Wave 1-A.** Los records
  `shared/references/conventions/platform/infrastructure/*.md` no existen
  aún en esta base (`origin/dev` @ `39e7cbc8`); existen en el worktree
  hermano `../infra-conventions/` (rama `feat/infra-conventions`), desde
  donde se verificó su existencia y contenido por lectura. Las rutas son el
  contrato de interfaz según el subordinate. El controlador debe integrar
  Wave 1-A antes o junto con esta change y re-validar las citas al
  integrar; hasta entonces los links `[INF]` no resuelven en esta rama
  sola (en los protocolos van como rutas en código, no como links markdown).
- **Webflow sin record de lenguaje.** No existe record `[COD]` para el
  builder visual ni para HTML/CSS (Fase 6.1 lo declara). El protocolo cita
  typescript solo para el JS embebido y declara el hueco; estos no deben
  leerse como "cubiertos por record".
- **Puesto 26 con cuerpo vacío.** `dotnet-build-api` sigue el criterio del
  macro-plan: alcance por título + record `[COD]` csharp, sin inventar
  funciones del puesto.
- **Marketplace raíz intacto por contrato.** El hook `sync` pasó porque el
  plugin nuevo aún no está registrado en `.claude-plugin/marketplace.json`;
  el registro (y su bump) lo hace el controlador al integrar, junto con el
  resto de toolkits nuevos de la wave.
- **Primer intento de shell bloqueado por el guard de stderr** (redirección
  desnuda prohibida por la política StS); se re-corrió sin esa redirección,
  sin pérdida de evidencia.
- **Sin desborde de alcance:** no se detectó necesidad de tocar paths fuera
  de los reclamados; no aplica estado BLOCKED.
