# convention: ci-pipeline-baseline
id: ci-pipeline-baseline · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-15 · ttl_expires: 2027-06-15
parent: infrastructure

## GOAL

Un pipeline CI "bien escrito" bajo este record reproduce local=CI, cachea
sin envenenar versiones, fail-closed en seguridad y nombra cada job con
verbo-tipo-sujeto, extendiendo el record `platform/ci-workflows`.

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | repo | `shared/references/conventions/platform/ci-workflows/README.md` (vocabulario exacto por herramienta; `javascript` sí, `typescript` no en CodeQL) | load-bearing | RULES R5, R6 |
| S2 | repo | `shared/references/engineering-standards/ci-security-standards.md` (CIS: tres familias de gates, scan fail-closed, templates vendorizados) | load-bearing | RULES R4, R7 |
| S3 | repo | `shared/references/engineering-standards/toolchain-local-ci-consistency.md` (TCC: misma ABI y runtime local=CI) | load-bearing | RULE R2 |
| S4 | repo | `shared/references/engineering-standards/dependency-caching.md` (DPC: cache del store por hash de lockfile) | load-bearing | RULE R3 |
| S5 | repo | `shared/references/engineering-standards/pre-commit-hooks.md` (PCH: hooks locales vendorizados, subset rápido previo al push) | context | RULE R1 |

## RULES

- R1 [fast-local-first] Lo barato y rápido corre antes en local (hooks
  PCH/commit-msg y un subset documentado del CI); el CI completo es el
  gate, nunca el primer lugar donde se descubre un error de formato → S5
- R2 [local-ci-parity] El job de CI usa la misma toolchain canónica que
  local (misma imagen/ABI según TCC, misma versión de runtime pineada);
  un verde local y rojo en CI por versión distinta es defecto del pin,
  no del código → S3
- R3 [cache-by-lockfile] El store de dependencias se cachea keyed por
  hash del lockfile y variante ABI (DPC+TCC); un cache restaurado con la
  ABI equivocada debe fallar rápido, no silenciosamente → S4, S3
- R4 [fail-closed-security] Las familias lint/SAST/contenedor-IaC de CIS
  bloquean el merge en `CRITICAL,HIGH`; solo lo advisory (SBOM, DAST)
  puede ser `continue-on-error` → S2
- R5 [exact-vocabulary] Cada input usa el vocabulario real de la
  herramienta (ej. CodeQL: `javascript`, no `typescript`) y ningún step
  inexistente en la versión pineada (record `ci-workflows` R1-R2) → S1
- R6 [job-naming] Cada job se nombra verbo-tipo-sujeto
  (`test-run-unit`, `lint-check-types`) y expira con `timeout-minutes`;
  concurrencia por rama para cancelar corridas obsoletas → S1
- R7 [vendored-templates] Los workflows se derivan de templates
  vendorizados (CIS), no se autoran por repo; un defecto de template se
  corrige en la fuente y se re-deriva → S2, S1

## BASELINE CHECKLIST

- [ ] Hooks locales (PCH) + subset rápido documentado antes del push
- [ ] Misma toolchain/ABI local=CI (TCC); runtime pineado en ambos lados
- [ ] Cache del store por hash de lockfile (+ variante ABI)
- [ ] Gates CIS fail-closed (`CRITICAL,HIGH` bloquean); advisory aparte
- [ ] Vocabulario exacto de cada herramienta; actions pineadas por versión
- [ ] Jobs nombrados verbo-tipo-sujeto, con timeout y concurrencia por rama
- [ ] Workflows derivados de templates vendorizados, sin autoría por repo
- [ ] Checks requeridos para merge visibles en la rama protegida

## COUNTEREXAMPLES

```yaml
# ❌ wrong: lenguaje inválido, sin timeout, job sin nombre accionable
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: github/codeql-action/init@v3
        with: { languages: typescript }

# ✅ right: vocabulario válido, nombre verbo-tipo-sujeto, timeout y pin
jobs:
  security-scan-codeql:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }
    steps:
      - uses: github/codeql-action/init@v3
        with: { languages: javascript }
```

## GATES

- local: `python3 -c "import yaml,glob; [yaml.safe_load(open(f)) for f in glob.glob('.github/workflows/*.yml')]"` +
  hooks PCH (`pre-commit run --all-files` sobre lo tocado)
- CI: la corrida completa del pipeline en el PR (install frozen DPC +
  lint/typecheck/test/build + familia de seguridad CIS fail-closed);
  verde local + rojo CI por pin distinto = defecto del pin (R2)

Dogfood concreto: sobre un hello-service, abrir un PR con el workflow y
verificar evidencia observable: (a) todos los jobs con nombre
verbo-tipo-sujeto terminan en verde, (b) el cache se restaura en la
segunda corrida (log `Cache restored`), (c) un cambio de vocabulario
inválido (`typescript`) hace fallar el job de seguridad en `init`, lo que
prueba que el gate detecta el error.

## LESSONS

- L1: Un nombre intuitivo puede ser inválido (`typescript` en CodeQL);
  el pipeline falla en `init` y el fix va en el template vendorizado,
  no repo por repo (record `ci-workflows`) → RULES R5, R7

## RECEIPT

<!-- candidate_sha + risk tier + lenses + verdict — se emite con el primer
     dogfood ejecutado sobre un repo consumidor; este record sigue draft. -->
