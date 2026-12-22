# Evidence — add-software-frameworks-toolkit

Rama: `feat/software-frameworks-toolkit` (base `origin/dev`).
Sin push.
Esta change tiene commits de plan OpenSpec, toolkit + skills, evidencia y
registro en marketplace.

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

Registro (grupo 3):

- `.claude-plugin/marketplace.json` (entrada `software-frameworks-toolkit` 0.1.0)

Este archivo:
`openspec/changes/add-software-frameworks-toolkit/evidence/evidence-software-frameworks.md`.

Fuera del alcance reclamado no se tocó nada: sin `package.json` de otros
toolkits, sin skills IoT ni por proveedor.
Staging solo por paths reclamados (nunca `git add -A`).

## Comandos corridos y resultados

| Comando | Exit / resultado |
|---|---|
| `git status --short --branch` (inicial) y `git log --oneline -3` | rama `feat/software-frameworks-toolkit`, árbol limpio. El subordinate está ignorado por `.gitignore:67` `subordinate-*.md` |
| `python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/software-frameworks-toolkit/skills` | exit 0 — `OK: 6 skills validated` |
| `python3 .github/scripts/check-sss-shims.py` | exit 0 — `568 skills, 0 new violation(s)` |
| `python3 .github/scripts/check-skills-catalog.py` | exit 0 — `skills catalog OK (26 units)` |
| `openspec validate add-software-frameworks-toolkit` | exit 0 — `Change 'add-software-frameworks-toolkit' is valid` |
| parse JSON de `plugin.json` y `package.json` | exit 0 — ambos `software-frameworks-toolkit` `0.1.0` |
| `node --version` / `tsc --version` | `v26.8.2` / `Version 5.9.3` (versión de tsc medida en el record `[COD]` typescript) |
| `dotnet --info` | exit 255 — stub snap sin SDK. Intenta descargar el SDK y exige `sudo` sin terminal. No hay SDK .NET ejecutable en este entorno |
| smoke efímero de gate-shape en `/tmp/opencode/sf-node-smoke/` (fuera del repo, no versionado) | exit 0 en `tsc --noEmit -p tsconfig.json`, `tsc -p tsconfig.json` y `node dist/main.js`. Salida `{"status":"ok","service":"sf-smoke"}`. Alcance exacto: compilación strict y corrida de una función pura de salud. No es una API HTTP scaffolded. No prueba lockfile/paquete. No es dogfood de `node-build-api` ni despliegue alguno |
| `python3 /tmp/opencode/verify_sf.py` (ad-hoc, no versionado) | exit 0 — 6 protocolos citan su `[COD]` y su `[INF]` primario por ruta. Declaran smoke pendiente y secciones Frontier/Procedure/Gates/Guardrails/Evidence. Catálogo = carpetas en disco. 0 carpetas con prefijo `aws-`/`azure-`/`google-`. 0 links relativos rotos en los `.md` reclamados. 0 textos con forma de secreto. Las rutas `[INF]` citadas existen en `dev` |
| `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msgfile>` | exit 0 en los 3 mensajes (plan, toolkit, evidencia) |
| `git commit -F <msgfile>` grupo 1 | exit 0. Hooks pre/commit-msg en verde (marketplace sync, MCP status, catálogo, SSS, prosa) |
| `git commit -F <msgfile>` grupo 2 | exit 0. Hooks en verde, sin bypass |

`verify_sf.py` y el smoke efímero viven en `/tmp/opencode/` (no versionados).
El verificador cruza carpetas, catálogo y plugin.
También chequea citas `[COD]`/`[INF]` por slug y secciones obligatorias del
protocolo.
También revisa prefijos de proveedor prohibidos y resolución de links
relativos.
También confirma que los records `[INF]` citados existen.

## Verificación ejecutada

- OpenSpec: `openspec validate add-software-frameworks-toolkit` → válido.
- Skills: `validate-skills.py` (6 OK).
  `check-sss-shims.py` (0 violaciones nuevas en 568).
  `check-skills-catalog.py` (26 units OK).
  Corridos directo y de nuevo vía hooks en ambos commits.
- Namespace: ninguna carpeta de skill empieza con `aws-`/`azure-`/`google-`.
  El despliegue serverless nombra el patrón y deja el proveedor como input
  de la IaC del repo (revisión WAF por puntero).
- Citas: cada protocolo cita su record `[COD]`.
  Es `language/typescript/README.md` o `language/csharp/README.md`.
  Cada protocolo cita al menos un baseline `[INF]` por ruta.
  Deriva sus gates de esos records sin copiar su texto.
- Toolchain real presente: `node` v26.8.2 y `tsc` 5.9.3 ejecutables.
  `dotnet` no ejecutable (exit 255, stub snap).

## Smoke por skill (declarado, no afirmado)

| Skill | Estado |
|---|---|
| `node-build-api` | **Pendiente.** Sin API scaffolded ni corrida contra un repo consumidor. Solo el gate-shape efímero de arriba (tsc strict + node). Ese gate no cuenta como dogfood del stack |
| `node-deploy-serverless` | **Pendiente.** Ningún despliegue ejecutado. Ningún plan/apply existe |
| `reactnative-build-app` | **Pendiente.** Sin bundle JS, sin build nativo, sin device/emulador |
| `dotnet-build-api` | **Pendiente.** Sin SDK .NET en el entorno (exit 255). Restore/build/test/probe no corridos |
| `dotnet-build-frontend` | **Pendiente.** Ídem `dotnet-build-api`. Además sin workloads MAUI |
| `webflow-build-site` | **Pendiente.** Sin acceso a workspace de Webflow. Ningún sitio construido ni publicado |

Ningún puesto del macro-plan §3 pasa a "cubierto" por esta change.
Los puestos 1, 17, 26, 27 y 29 quedan Parcial con las skills nombradas.
La causa es la espera del hello-service/dogfood por stack que cada protocolo
declara.

## Incertidumbres

- **Records `[INF]` en `dev`.** Los records
  `shared/references/conventions/platform/infrastructure/*.md` ya están en
  `dev` por el merge de #239.
  El rebase de esta rama valida que las citas resuelven.
  Ver `evidence/evidence-software-frameworks-gate.md` para el detalle del
  rebase.
- **Webflow sin record de lenguaje.** No existe record `[COD]` para el
  builder visual ni para HTML/CSS (Fase 6.1 lo declara).
  El protocolo cita typescript solo para el JS embebido y declara el hueco.
  No deben leerse como "cubiertos por record".
- **Puesto 26 con cuerpo vacío.** `dotnet-build-api` sigue el criterio del
  macro-plan: alcance por título + record `[COD]` csharp, sin inventar
  funciones del puesto.
- **Marketplace raíz registrado.** La rama registra `software-frameworks-toolkit`
  0.1.0 en `.claude-plugin/marketplace.json`.
  `marketplace_versioning.py sync` y `check --range origin/dev..HEAD` pasan.
- **Primer intento de shell bloqueado por el guard de stderr** (redirección
  desnuda prohibida por la política StS).
  Se re-corrió sin esa redirección, sin pérdida de evidencia.
- **Sin desborde de alcance:** no se detectó necesidad de tocar paths fuera
  de los reclamados. No aplica estado BLOCKED.
