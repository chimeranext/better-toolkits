# Design — add-software-frameworks-toolkit

## Context

Ver `proposal.md` (Why) y `specs/` (contratos).
Estado verificado en esta rama (base `origin/dev` actualizado por rebase):

- Records `[COD]` existentes en
  `shared/references/conventions/language/typescript/README.md` (T1–T6:
  `tsc --noEmit`, `strict`, estilo eslint+prettier, errores prescriptivos,
  BDD con matcher nativo) y `.../csharp/README.md` (R1–R5:
  `packages.lock.json` + `--locked-mode`, `build -warnaserror`,
  `dotnet format --verify-no-changes`, `dotnet test`).
- Records `[INF]` integrados en `dev` por la change
  `add-infra-conventions-records` (PR #239).
  Viven en
  `shared/references/conventions/platform/infrastructure/`:
  `README.md`, `iac-terraform-baseline`, `container-image-baseline`,
  `ci-pipeline-baseline`, `observability-baseline`,
  `secrets-runtime-baseline` y `environments-promotion`.
  Las citas de los protocolos resuelven en esta rama.
  Protocolo no se copia: se referencia.
- Molde de toolkit: `toolkits/logistics-toolkit/` (plugin.json, package.json
  con catálogo `skills`, README, `skills/<slug>/SKILL.md`,
  `references/<slug>/protocol.md`) y claims SSS de WAF
  (`validate-skills.py`, `check-sss-shims.py`, `check-skills-catalog.py`).

## Goals / Non-Goals

- Goals: un toolkit de frameworks de *programación* con una skill por
  capacidad de stack.
  Los protocolos son ejecutables (procedimiento, gates locales, guardrails,
  evidencia esperada).
  Cada protocolo compone `[COD]` + `[INF]` por referencia.
  No duplica el record de lenguaje, el baseline de infraestructura, ni el
  SSOT transversal de otro toolkit.
- Non-goals: skills IoT, skills por proveedor, publicar en tiendas, afirmar
  despliegues no ejecutados.

## Decisions

1. **Prefijo = framework de programación, nunca proveedor cloud.**
   `node-*`, `reactnative-*`, `dotnet-*`, `webflow-*`.
   Los prefijos `aws-`/`azure-`/`google-` son exclusivos de
   `well-architected-frameworks-toolkit` (regla de namespace de Fase 6.2).
   `node-deploy-serverless` nombra el *patrón* de despliegue.
   El patrón cubre funciones + almacenamiento de artefactos + hosting +
   identidad vía IaC.
   El proveedor concreto es un input del repo consumidor, no una skill.
   Su revisión Well-Architected vive en WAF.
2. **Un protocolo por skill, con mapa `[COD]` + `[INF]` explícito.**
   Alternativa: protocolos genéricos por lenguaje. Rechazada: build y deploy
   tienen gates distintos (typecheck/lockfile vs plan/HITL/promoción).
   El mapa por skill hace auditable qué record y qué baseline aplican.
3. **Referencia por ruta, cero copia de `[COD]`/`[INF]`.**
   Cada protocolo cita el record por su path en
   `shared/references/conventions/...` y deriva solo la aplicación al stack
   (ej. typescript T1 → `npm run typecheck` en el repo Node).
   Si el record cambia, el protocolo ya apunta al texto vigente.
4. **Fronteras por puntero, no por duplicación.**
   - Proceso de desarrollo → `make-no-mistakes-toolkit` (este toolkit es
     conocimiento de stack, no el pipeline).
   - Frameworks de arquitectura cloud y proveedores → WAF.
   - Testing/seguridad/liveness transversal → `assurance-toolkit` (SSOT).
     `code-conventions-audit` reporta `[COD]`/`[INF]` warn-no-block.
   - Publicación/CI de apps y MAUI store → `app-gtm-release-toolkit`
     (`cicd-setup`, `maui-publishing`).
     `dotnet-build-frontend` deja la app buildeable con evidencia y deriva
     la publicación.
   - Flutter/Dart → `flutter-*` de assurance (cross-ref en README, sin skill
     nueva acá).
5. **Smoke pendiente declarado, nunca despliegue afirmado.**
   Ningún entorno real (cuenta cloud, device/emulador, workspace Webflow,
   SDK .NET) se usó en esta change.
   Cada protocolo declara su estado de smoke.
   La verificación ejecutada acá es documental + validators + chequeo de
   toolchains presentes.
   `node`/`tsc` sí existen. `dotnet` no: stub snap sin SDK.
   Todo queda asentado en la evidencia.
6. **Webflow sin record de lenguaje propio.**
   Webflow es builder visual + HTML/CSS/JS embebido.
   No es un lenguaje con record `[COD]` (Fase 6.1 lo dice explícito).
   Su protocolo cita el record typescript solo para el código JS embebido
   (con `// @ts-check` en `.js`, T1).
   Declara el hueco para HTML/CSS y el builder visual.

## Risks / Trade-offs

- [Protocolo sin dogfood real] → cada protocolo trae gates ejecutables y un
  criterio de evidencia.
  Hasta correr el hello-service por stack, el smoke queda pendiente
  declarado.
  Ningún puesto §3 pasa a "cubierto" por esta change.
- [Confusión de nombres `*-frameworks-toolkit`] → README y cada protocolo
  repiten la frontera triple (proceso / programación / arquitectura cloud).

## Migration Plan

Aditivo puro: toolkit nuevo + OpenSpec change.
Rollback = borrar `toolkits/software-frameworks-toolkit/` y esta change.
Sin shims, sin breaking.
El registro en `.claude-plugin/marketplace.json` raíz está en un commit
propio de esta rama y coincide con `plugin.json` 0.1.0.

## Open Questions

- Record `[COD]` para código embebido Webflow HTML/CSS: hoy cubre solo el JS
  (typescript).
  ¿Se crea un record `web` en una change de conventions?
  Queda fuera de alcance acá y asentado en la evidencia de
  `webflow-build-site`.
