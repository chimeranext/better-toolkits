# convention: container-image-baseline
id: container-image-baseline · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-15 · ttl_expires: 2027-06-15
parent: infrastructure

## GOAL

Una imagen "bien escrita" bajo este record es reproducible desde un único
`Containerfile` canónico, corre sin root, no carga secretos en ninguna
capa y se promueve por digest entre ambientes.

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | repo | `shared/references/engineering-standards/toolchain-local-ci-consistency.md` (TCC: una sola ABI libc local=CI, `Containerfile` canónico referenciado por ambos lados) | load-bearing | RULES R1, R2 |
| S2 | repo | `shared/references/engineering-standards/dependency-caching.md` (DPC: lockfile + install frozen + store cacheado por hash) | load-bearing | RULE R3 |
| S3 | repo | `shared/references/engineering-standards/ci-security-standards.md` (CIS: scan de imagen con Trivy, fail-closed en `CRITICAL,HIGH`) | load-bearing | RULE R5 |
| S4 | repo | `shared/references/engineering-standards/build-artifacts-gitignore.md` (BGI: artefactos fuera del árbol versionado) | context | RULE R6 |

## RULES

- R1 [single-toolchain] Existe un único `Containerfile` (o Dockerfile)
  canónico en la raíz del servicio y local y CI construyen desde él, con
  la misma ABI libc (TCC: nunca musl local con glibc en CI) → S1
- R2 [pinned-base] La imagen base se pinea por tag y digest
  (`FROM node:24-alpine@sha256:...`); `latest` está prohibido → S1
- R3 [frozen-deps] La etapa de build instala dependencias desde el
  lockfile commiteado en modo frozen/locked (DPC); sin resolución flotante
  dentro de la imagen → S2
- R4 [least-privilege] La imagen corre con usuario no-root (`USER`),
  expone solo puertos declarados y trae un `HEALTHCHECK` o endpoint de
  salud comprobable → S3
- R5 [no-secrets-in-layers] Ningún secreto entra por `ARG`, `COPY` de
  `.env` ni carpeta de contexto (`.dockerignore` excluye `.env*` y
  `*.tfstate*`); el scan de imagen de CIS debe pasar sin `CRITICAL,HIGH`
  → S3
- R6 [small-context] El contexto de build es chico y explícito:
  `.dockerignore` versionado, builds multi-stage (el stage final no
  contiene toolchain ni fuentes de test) → S4

## BASELINE CHECKLIST

- [ ] `Containerfile` único en la raíz; Makefile local y CI construyen desde él
- [ ] Base pineada por tag + digest; sin `latest`
- [ ] Install frozen desde lockfile commiteado (DPC)
- [ ] Multi-stage; imagen final sin toolchain ni fuentes de test
- [ ] `USER` no-root; salud comprobable (`HEALTHCHECK` o endpoint)
- [ ] `.dockerignore` excluye `.env*`, `*.tfstate*`, `node_modules`/stores
- [ ] Scan de imagen (CIS/Trivy) sin `CRITICAL,HIGH`
- [ ] La imagen se identifica por digest para promover (ver
      `environments-promotion.md`)

## COUNTEREXAMPLES

```dockerfile
# ❌ wrong: base flotante (ABI impredecible), root, secreto por ARG
FROM node:latest
ARG API_KEY
COPY .env .
COPY . .
USER root

# ✅ right: pin por digest, deps frozen, no-root, sin secretos en capas
FROM node:24-alpine@sha256:0000000000000000example
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY --chown=node:node src ./src
USER node
HEALTHCHECK CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
```

## GATES

- local: `podman build -f Containerfile -t hello:ci .` (o `docker build`)
  + `podman run --rm --entrypoint id hello:ci` debe mostrar uid ≠ 0
- CI: lo local + scan de imagen de CIS
  (`shared/references/engineering-standards/ci-security-standards.md`,
  Trivy fail-closed en `CRITICAL,HIGH`)
  + `podman history --no-trunc hello:ci` sin capas con rutas de secretos

Dogfood concreto: construir el hello-service de sandbox, verificar uid
no-root, salud `200` en el endpoint declarado y scan limpio; registrar el
digest de la imagen construida como evidencia.

## LESSONS

- L1: Mezclar musl en local con glibc en CI rompe bindings nativos y
  caches entre ambientes; el `Containerfile` único es el antídoto (TCC)
  → RULE R1

## RECEIPT

<!-- candidate_sha + risk tier + lenses + verdict — se emite con el primer
     dogfood ejecutado sobre un repo consumidor; este record sigue draft. -->
