# convention: environments-promotion
id: environments-promotion · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-15 · ttl_expires: 2027-06-15
parent: infrastructure

## GOAL

Un ambiente "bien promovido" bajo este record ejecuta exactamente el
mismo artefacto probado en el ambiente anterior (por digest immutable),
configuración y secretos por ambiente y un gate humano antes de prod.

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | repo | `shared/references/engineering-standards/release-cut.md` (REL: corte consolidado, gate humano de segunda persona en prod) | load-bearing | RULES R1, R5 |
| S2 | repo | `shared/references/engineering-standards/gitflow-trunk.md` (GGT: modelo de ramas que alimenta la promoción) | load-bearing | RULE R4 |
| S3 | repo | `shared/references/engineering-standards/ci-security-standards.md` (CIS: gates fail-closed previos a cualquier promoción) | load-bearing | RULE R3 |
| S4 | repo | `shared/references/conventions/platform/infrastructure/container-image-baseline.md` (este grupo: la imagen se identifica por digest) | context | RULE R2 |

## RULES

- R1 [ordered-environments] La promoción sigue el orden declarado
  dev → staging → prod (o el subconjunto que el repo declare); nada
  salta de dev a prod sin pasar por el ambiente de verificación → S1
- R2 [same-artifact] Se promueve el artefacto exacto probado, identificado
  por digest (imagen) o commit+versión (otros artefactos); reconstruir
  "lo mismo" por ambiente está prohibido por construcción → S4
- R3 [gates-before-promotion] Cada salto exige los gates del baseline del
  tema en verde en el ambiente origen (pipeline CIS + salud observable),
  no solo en CI → S3
- R4 [env-scoped-config] Configuración y secretos son por ambiente
  (nombres declarados en el repo, valores fuera; ver
  `secrets-runtime-baseline.md`); el código y la imagen no cambian entre
  ambientes → S2
- R5 [hitl-prod-gate] El salto a prod exige aprobación humana explícita
  sobre el digest exacto (gate de segunda persona de REL); la aprobación
  de un digest no autoriza otro → S1
- R6 [rollback] Toda promoción declara su rollback (digest anterior
  re-desplegable o migración reversible) antes de ejecutarse; promover
  sin rollback declarado es el defecto, no el rollback → S1

## BASELINE CHECKLIST

- [ ] Orden de ambientes declarado; sin saltos dev→prod
- [ ] Artefacto promovido por digest/commit exacto, sin rebuild por ambiente
- [ ] Gates verdes en el ambiente origen (CI + salud), asentados
- [ ] Config/secretos por ambiente; imagen idéntica entre ambientes
- [ ] Aprobación HITL sobre el digest exacto antes de prod
- [ ] Rollback declarado (digest anterior) probado o ejercitable

## COUNTEREXAMPLES

```bash
# ❌ wrong: rebuild por ambiente (el artefacto de prod nunca fue probado)
docker build -t app:prod-prod ./app && kubectl apply -k overlays/prod

# ✅ right: mismo digest de staging a prod, con aprobación asentada
test "$(cat staging.digest)" = "$(cat candidate.digest)" # mismo artefacto
# HITL: aprobar candidate.digest en el registro de promoción → prod
kubectl set image deploy/app app=registry/app@sha256:$(cat candidate.digest)
```

## GATES

- local: `test "$(cat staging.digest)" = "$(cat candidate.digest)"`
  (exit 0 solo si el artefacto promovido es el probado)
- CI: gates de promoción del pipeline (`ci-pipeline-baseline.md`) +
  verificación de salud post-despliegue en el ambiente destino
  (endpoint de readiness de `observability-baseline.md` en `200`)

Dogfood concreto: promover el hello-service de sandbox de staging a un
ambiente "prod" local por digest, verificar `200` en readiness, revertir
al digest anterior (rollback) y volver a verificar `200`; asentar ambos
digests y la aprobación como evidencia.

## LESSONS

- L1: Reconstruir por ambiente invalida toda la verificación previa: el
  artefacto de prod debe ser bit-idéntico al probado → RULE R2

## RECEIPT

<!-- candidate_sha + risk tier + lenses + verdict — se emite con el primer
     dogfood ejecutado sobre un repo consumidor; este record sigue draft. -->
