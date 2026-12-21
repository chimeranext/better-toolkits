# convention: secrets-runtime-baseline
id: secrets-runtime-baseline · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-15 · ttl_expires: 2027-06-15
parent: infrastructure

## GOAL

Un secreto "bien tratado" bajo este record nunca vive en repo, imagen ni
logs: nace en un gestor de secretos, llega al runtime por inyección del
entorno, tiene dueño y rotación, y su ausencia se puede demostrar.

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | repo | `shared/references/engineering-standards/ci-security-standards.md` (CIS: scan de secretos con Trivy dentro de la familia fail-closed) | load-bearing | RULES R5, R6 |
| S2 | repo | `AGENTS.md` (mapa de credenciales por servicio: secretos nunca entran al repo, chat ni logs; archivos TOML `0600` escritos por el usuario) | load-bearing | RULES R1, R7 |
| S3 | repo | `shared/references/conventions/platform/infrastructure/container-image-baseline.md` (este grupo: ningún secreto en capas de imagen) | load-bearing | RULE R4 |
| S4 | repo | `shared/references/conventions/platform/infrastructure/observability-baseline.md` (este grupo: logs sin secretos ni PII) | context | RULE R6 |

## RULES

- R1 [never-in-repo] Ningún secreto se commitea: ni en código, ni en
  `.env`, ni en tfvars, ni en fixtures. En el repo solo van plantillas con
  **nombres** de variables (`*.example`) y valores dummy → S2
- R2 [manager-owned] Cada secreto vive en un gestor (secret manager del
  proveedor o vault equivalente) con dueño nombrado; fuera del gestor no
  hay segunda copia "de respaldo" en discos ni chats → S2
- R3 [scoped-identity] Cada servicio/ambiente autentica con su propia
  identidad de mínimo privilegio y solo lee sus secretos; ningún token
  compartido entre dev y prod → S2
- R4 [runtime-injection] El secreto llega al proceso en runtime
  (variable de entorno del orquestador o archivo montado con permisos
  restrictivos), nunca horneado en la imagen ni pasado como build-arg
  (quedan en la historia de capas) → S3
- R5 [ci-secrets] Los secretos de CI solo están en el almacén del runner,
  se enmascaran en logs y los PRs de forks no los reciben; un workflow que
  los imprime es defecto bloqueante (CIS) → S1
- R6 [redaction] Logs, errores, trazas y artefactos de CI redactan
  secretos y PII; un secreto que aparece en un log se rota, no se borra
  el log → S1, S4
- R7 [rotation] Todo secreto tiene cadencia de rotación declarada y
  procedimiento de revocación; una credencial de humano/agente vive en
  archivo local `0600` fuera del repo, escrita por su dueño → S2

## BASELINE CHECKLIST

- [ ] Solo `*.example` con nombres de variables en el repo; sin `.env` real
- [ ] Cada secreto con dueño y gestor declarado; sin copias sueltas
- [ ] Identidad por servicio/ambiente, mínimo privilegio
- [ ] Inyección en runtime (env/mount); nunca `ARG`/`COPY` a la imagen
- [ ] `.dockerignore` excluye `.env*`; scan de secretos (CIS) en CI
- [ ] PRs de fork sin secretos de CI; logs de CI enmascarados
- [ ] Redacción en logs/trazas verificada con un valor dummy
- [ ] Rotación y revocación declaradas por tipo de secreto

## COUNTEREXAMPLES

```dockerfile
# ❌ wrong: el secreto queda en la capa y en la historia de la imagen
ARG DB_PASSWORD
RUN echo "postgres://app:${DB_PASSWORD}@db/app" > /app/config.ini

# ✅ right: la imagen trae solo la plantilla; el valor llega en runtime
COPY config.ini.example /app/config.ini
# CMD reads DATABASE_URL from the environment injected by the orchestrator
```

## GATES

- local: `git grep -nE 'BEGIN [A-Z ]*PRIVATE KEY|api[_-]?key[[:space:]]*[:=]' -- ':!*.example'`
  debe devolver cero coincidencias (exportar solo nombres en plantillas)
- CI: scan de secretos/fs de CIS
  (`shared/references/engineering-standards/ci-security-standards.md`)
  dentro de la familia fail-closed

Dogfood concreto: inyectar un secreto dummy por entorno en el
hello-service de sandbox, ejecutar una request y capturar su salida
completa (stdout+stderr en el mismo sink); exigir que el dummy no aparece
en la captura ni en la historia de capas de la imagen
(`podman history --no-trunc`), y sí está disponible dentro del proceso.

## LESSONS

- L1: Un `ARG` de build no es un canal secreto: persiste en la historia
  de la imagen para cualquiera con acceso al registro → RULE R4

## RECEIPT

<!-- candidate_sha + risk tier + lenses + verdict — se emite con el primer
     dogfood ejecutado sobre un repo consumidor; este record sigue draft. -->
