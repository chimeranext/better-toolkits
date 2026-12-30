# Evidence — marketing-analytics-connectors (Wave 4-P, subordinate mkt-analytics)

- Worktree: `.agents/worktrees/mkt-analytics`
- Rama: `feat/marketing-analytics` (base `origin/dev` @ `39e7cbc8`)
- Sint push. Staging limitado a las rutas reclamadas por el contrato.
- Fecha de ejecución: 2026-12-15.

## Nota sobre el macro-plan

El contrato pide leer "macro-plan §5 Fase 7 [MKT] y §4 [MKT] corregida".
Ese documento no existe en este worktree (búsqueda: `glob **/*macro*plan*`
sin resultados; `grep` de `Fase 7` / `Wave 4-P` en el repo sin resultados).
Se trabajó con el resumen normativo del propio contrato: GA4
instrumentation ya existe en `landing-instrumentation` (no duplicar) y
esta ola es la capa de datos dentro del toolkit existente. La frontera
GA4-instalación vs GA4-reporting quedó declarada en el protocolo, la
spec y el design de este change.

## Fuentes oficiales verificadas por skill (2026-12-15)

Verificación vía Context7 (`resolve-library-id` + `query-docs`) y fetch
directo de docs/specs oficiales. Sin credenciales de ningún servicio.

| Skill | Superficie verificada | Fuente |
|---|---|---|
| `ga4-report-analytics` | `POST analyticsdata.googleapis.com/v1beta/properties/{id}:runReport`, ADC bearer, `x-goog-user-project`, offset/limit strings (default 10000, max 250000), `metadata` endpoint | Context7 `/websites/developers_google_analytics_devguides_reporting_data_v1` |
| `semrush-audit-seo` | `GET api.semrush.com/?type=domain_rank|domain_organic|domain_organic_unique|subfolder_organic`, `backlinks_historical` en `/analytics/v1/`, `key=`, CSV `;`, `display_limit/offset`, unidades API | Context7 `/websites/developer_semrush_api` |
| `buffer-schedule-posts` | GraphQL `https://api.buffer.com`: `account.organizations`, `channels(organizationId)`, `createPost` con `customScheduled+dueAt` / `addToQueue`, unión `PostActionSuccess|MutationError` | Context7 `/websites/developers_buffer` |
| `hootsuite-manage-accounts` | `platform.hootsuite.com`: OAuth2 `organization_app`/`member_app`, scope `analytics:read` opcional, `GET /v1/socialProfiles`, `POST /messages` (201), límites 20 req/s y 100000/día, headers `X-Account-Quota*` | Context7 `/websites/developer_hootsuite` |
| `metricool-report-social` | `app.metricool.com/api`, header `X-Mc-Auth`, query `userId`+`blogId`; spec oficial `swagger.json` OpenAPI 3.0.1 con 603 paths (fetch + parseo de paths `/stats/timeline/{metric}`, `/stats/aggregations/{category}`, `/stats/values/{category}`, `/v2/analytics/aggregation`, `/admin/simpleProfiles`) | Context7 `/websites/app_metricool_resources_apidocs` + `webfetch https://app.metricool.com/api/swagger.json` |
| `supermetrics-extract-report` | API access pago (API key), Hub Query Manager (build/preview/save en custom schema), output formats (K-JSON/JSON/Parquet), query URL con API key = password, Short URL, destinos Sheets/Looker Studio/Excel/Power BI/BigQuery/Hub | Context7 `/websites/supermetrics` |

## Archivos creados (solo rutas reclamadas)

```
openspec/changes/marketing-analytics-connectors/.openspec.yaml
openspec/changes/marketing-analytics-connectors/proposal.md
openspec/changes/marketing-analytics-connectors/design.md
openspec/changes/marketing-analytics-connectors/tasks.md
openspec/changes/marketing-analytics-connectors/specs/marketing-analytics-connectors/spec.md
openspec/changes/marketing-analytics-connectors/evidence/evidence-mkt-analytics.md   (este archivo)

toolkits/revenue-growth-toolkit/skills/{ga4-report-analytics,semrush-audit-seo,buffer-schedule-posts,hootsuite-manage-accounts,metricool-report-social,supermetrics-extract-report}/SKILL.md
toolkits/revenue-growth-toolkit/references/{mismos 6 slugs}/protocol.md
```

No tocados (fuera de alcance, verificado con `git status`): `package.json`
del toolkit, marketplace raíz, skills existentes del toolkit.

## Comandos corridos y resultado

| Comando | Resultado |
|---|---|
| `git status --porcelain` / `git branch --show-current` / `git log --oneline -3` | Rama `feat/marketing-analytics`, base `39e7cbc8`, árbol limpio al inicio |
| Lectura de skills existentes (`landing-instrumentation`, `media-plan`, `meta-graph-api`, `attribution-readout`, `social-publishing`) y del exemplar `add-gwscli-shared-skills` | Fronteras y forma SSS/shim tomadas de ahí |
| Context7 `resolve-library-id` ×6 + `query-docs` ×11 | IDs y payloads citados en la tabla de fuentes |
| `webfetch https://app.metricool.com/api/swagger.json` + parseo `execute`/`fetch` | 603 paths; subset analytics verificado |
| `python3 .github/scripts/check-sss-shims.py` | **PASS** — `568 skills, 0 new violation(s)` / `sss-shims: OK` |
| `python3 .github/scripts/check-skills-catalog.py` | **FAIL esperado por diseño** — reporta exactamente los 6 nombres nuevos como `missing_in_catalog=[buffer-schedule-posts, ga4-report-analytics, hootsuite-manage-accounts, metricool-report-social, semrush-audit-seo, supermetrics-extract-report]`, `not_on_disk=[]`. El catálogo lo integra el controlador (fuera de alcance de este subordinate) |
| `python3 shared/references/asd-ste100/scripts/prose_gate.py markdown <SKILL.md>` ×6 | **PASS** (exit 0) en los 6 shims |
| `prose_gate.py markdown` sobre protocolos/proposal/design/tasks/spec | Hallazgos advisory (cap 25 palabras, `;`, rotación de sinónimos). El gate Markdown enforced cubre solo `shared/references/engineering-standards/` (baseline shrink-only, verificado con `check-prose-standards.py`: OK). No aplica a estas rutas; se declara tal cual |
| `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <msg>` previo a cada commit | **PASS** (exit 0) en los 8 mensajes |
| Commits con hooks pre-commit/commit-msg instalados | PASS en marketplace, mcp-status, better-profile, code-smells, SSS, prose-standards, STE commit-msg. Único skip: `SKIP=skills-catalog-check` (declarado acá y en design.md §Risks), porque el gate de catálogo no puede pasar sin la integración del controlador |
| `git diff --stat 39e7cbc8..HEAD` | 17 archivos, +1271 líneas al momento previo a esta evidencia |

## Commits lógicos (CvC)

| Hash | Mensaje |
|---|---|
| `40d6bcac` | `docs(marketing-analytics): add openspec change for connector skills` |
| `272e1035` | `feat(revenue-growth): add GA4 report analytics skill` |
| `55ae34db` | `feat(revenue-growth): add SEMrush audit SEO skill` |
| `1db6cc7b` | `feat(revenue-growth): add Buffer schedule posts skill` |
| `dbcc159e` | `feat(revenue-growth): add Hootsuite manage accounts skill` |
| `239ac244` | `feat(revenue-growth): add Metricool report social skill` |
| `e0f9b1d8` | `feat(revenue-growth): add Supermetrics extract report skill` |
| (último) | `docs(marketing-analytics): record execution evidence` |

El archivo subordinate (`subordinate-mkt-analytics.md`, gitignored) se
borró antes del último commit, como exige el contrato.

## Estado por skill

| Skill | Shim SSS | Protocolo + fuentes oficiales | Frontera con existentes | Smoke en vivo |
|---|---|---|---|---|
| `ga4-report-analytics` | PASS | PASS (Context7 GA4 Data API) | Explícita: instalación → `landing-instrumentation` | **PENDING** — sin property ni credenciales Google; checklist read-only en el protocolo |
| `semrush-audit-seo` | PASS | PASS (Context7 SEMrush API) | Explícita: sin crawl ni rank-tracking | **PENDING** — sin suscripción ni API key; checklist `domain_rank` + control de unidades |
| `buffer-schedule-posts` | PASS | PASS (Context7 Buffer GraphQL) | Explícita: Publora → `social-publishing`; gate de confirmación humana pre-mutación | **PENDING** — sin token; smoke read-only (org/canales) + write smoke solo en canal test |
| `hootsuite-manage-accounts` | PASS | PASS (Context7 Hootsuite) | Explícita: Buffer/Publora separados; gating de developer app declarado | **PENDING** — sin developer app ni organización; token exchange + `socialProfiles` pendientes |
| `metricool-report-social` | PASS | PASS (spec oficial parseada, 603 paths) | Explícita: reporting only, sin scheduling | **PENDING** — sin token/userId/blogId; smoke `simpleProfiles` pendiente |
| `supermetrics-extract-report` | PASS | PASS (Context7 Supermetrics) | Explícita: capa conectora, no fuente; suplantar skills nativos no | **PENDING** — sin cuenta API access; smoke Hub preview + fetch de URL pendiente |

Ningún protocolo reclama acceso real a GA4/SEMrush/Buffer/Hootsuite/
Metricool/Supermetrics. Cada uno declara su smoke PENDING con fecha
(2026-12-15), según el contrato.

## Pendiente del controlador

1. Registrar los 6 nombres en `toolkits/revenue-growth-toolkit/package.json`
   (`skills[].skills`) y bumpear versiones según la política de
   marketplace; recién ahí el gate de catálogo pasa sin `SKIP`.
2. Correr los smokes en vivo de cada protocolo en el primer uso real
   (tareas 3.4 en `tasks.md`, quedan sin tildar a propósito).
