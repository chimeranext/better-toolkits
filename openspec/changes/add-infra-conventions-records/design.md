# Design — add-infra-conventions-records

## Context

Ver `proposal.md` (Why) y `specs/` (contratos). Estado actual verificado en
esta rama: `shared/references/conventions/platform/` tiene `ci-workflows`,
`observability`, `architecture-patterns`, `codeowners-rotation`,
`solidity-bsc`, `markdown` y `diagrams`; no existe `infrastructure/`. El SSOT
de prácticas vive en `shared/references/engineering-standards/index.md`
(45 prácticas) y manda referenciar por ruta, nunca copiar texto
(`index.md` líneas 3-7). El protocolo `code-conventions-audit` lista hoy
tres fuentes de reporte (detectores, clean-code, language records) y es
warn-no-block por invariante.

## Goals / Non-Goals

- Goals: una sección `[INF]` única y verificable por tema, compuesta desde
  el SSOT existente; cada record con propósito, checklist accionable,
  referencias por ruta y dogfood concreto ejecutable sobre un repo real.
- Non-goals: no duplicar CIS/TCC/DPC/PCH; no crear skills; no bump de
  marketplace; no `_dogfood/infrastructure/` en esta change (el macro-plan
  Fase 6.0 lo lista, pero el contrato de esta tarea lo excluye del alcance:
  queda como follow-up asentado en la evidencia).

## Decisions

1. **Un record por tema, índice del grupo en `README.md`.** Alternativa:
   un solo record monolítico. Rechazada: seis temas con gates distintos
   (terraform, imagen, pipeline, observabilidad, secretos, promoción)
   no se verifican con un solo gate; el índice compone y cada record
   se versiona solo.
2. **Referencia por ruta al SSOT, sin copiar contenido.** Cada record cita
   `shared/references/engineering-standards/<file>` como fuente
   load-bearing y redacta solo la aplicación al tema (ej. TCC → imagen
   canónica única del `Containerfile`). Esto respeta la regla del índice
   de engineering-standards y evita drift entre copias.
3. **`parent: infrastructure` en los seis baselines.** El índice es el
   padre del grupo; los hijos no duplican gates entre sí, referencian
   por id+versión exacta cuando un gate es compartido (regla del molde).
4. **Dogfood como gate ejecutable declarado, no como árbol nuevo.** Cada
   record declara comandos exactos sobre un hello-service/repo consumidor
   (fmt/validate/plan, build+scan, parse YAML + corrida de pipeline,
   span recibido en collector, grep de secretos, promoción del mismo
   digest). En esta change la verificación ejecutada es documental:
   validación OpenSpec, resolución de links y chequeo de secciones `[R]`.
5. **Cross-link sin renumerar en engineering-standards.** Sumar una
   práctica 46 falsificaría el conteo "45 practices" del índice; el
   cross-link va como nota posterior a la tabla, que es lo que el
   contrato pide ("solo cross-link").

## Risks / Trade-offs

- [Records draft sin dogfood ejecutado] → status `draft` honesto en cada
  cabecera; el gate dogfood queda declarado por record para la primera
  adopción real, igual que `platform/observability` hoy.
- [Duplicación inadvertida del SSOT] → SOURCES citan rutas; la evidencia
  incluye una verificación de que los records no copian párrafos de
  CIS/TCC/DPC/PCH (solo enunciados derivados por tema).
- [El audit suma una fuente que aún no tiene ejecutor] → la fuente entra
  como lectura warn-no-block, coherente con el invariante del protocolo;
  no se crea ejecutor en esta change.

## Migration Plan

Aditivo puro: crea el record-group y tres toques de índice/fuente.
Rollback = borrar `platform/infrastructure/` y revertir los tres toques.
Sin shims, sin breaking.

## Open Questions

- Ubicación del `_dogfood/infrastructure/` (hello-service IaC+CI): fuera
  de alcance de esta change; se propone como change siguiente cuando un
  consumidor real adopte los baselines.
