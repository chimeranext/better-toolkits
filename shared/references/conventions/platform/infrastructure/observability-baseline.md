# convention: observability-baseline
id: observability-baseline · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-15 · ttl_expires: 2027-06-15
parent: infrastructure

## GOAL

Un servicio observable bajo este record emite las tres señales (traces,
métricas, logs) hacia un backend declarado, con salud comprobable,
correlación entre señales y alertas con dueño, extendiendo el record
`platform/observability`.

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | repo | `shared/references/conventions/platform/observability/README.md` (export OTLP, par API+SDK pineado, tres señales, claves con enums tipados) | load-bearing | RULES R1-R4 |
| S2 | repo | `shared/references/engineering-standards/ci-security-standards.md` (CIS: gates fail-closed; lo observable no exime de seguridad) | context | RULE R6 |
| S3 | repo | `shared/references/conventions/platform/infrastructure/secrets-runtime-baseline.md` (este grupo: logs sin secretos ni PII en claro) | load-bearing | RULE R5 |

## RULES

- R1 [three-signals] El servicio emite traces, métricas y logs; instrumentar
  solo traces es deuda declarada (record `observability` O3) → S1
- R2 [neutral-export] La telemetría sale por OTLP hacia un backend
  compatible declarado en config de entorno; ningún exportador
  vendor-locked como único destino → S1
- R3 [correlation] Los logs llevan el contexto de correlación de la
  request (trace/request id) y las claves de atributos usan semconv o
  enums tipados, nunca strings crudos (record `observability` O4) → S1
- R4 [health] El servicio expone salud comprobable sin autenticar
  (liveness) separada de la preparación (readiness), consumible por el
  orquestador y por el gate de promoción → S1
- R5 [no-sensitive-data] Logs y atributos nunca contienen secretos ni PII
  en claro (ver `secrets-runtime-baseline.md`); el correlador no es una
  vía para filtrar payloads sensibles → S3
- R6 [owned-alerts] Cada alerta nace con dueño, umbral sobre un SLO
  declarado y enlace a runbook; una alerta sin dueño es ruido que se
  borra o se asigna, nunca se silencia → S2

## BASELINE CHECKLIST

- [ ] Traces + métricas + logs emitidos (no solo traces)
- [ ] Export OTLP a backend declarado por entorno; config fuera del código
- [ ] Logs con trace/request id; atributos con claves tipadas/semconv
- [ ] Liveness y readiness separados y sin auth en liveness
- [ ] Sin secretos ni PII en logs/atributos (muestreo verificado)
- [ ] Dashboards mínimos: salud, latencia/errores, saturación
- [ ] Alertas con dueño + SLO + runbook enlazado
- [ ] Retención y cardinalidad acotadas (etiquetas sin ids de usuario)

## COUNTEREXAMPLES

```python
# ❌ wrong: solo traces, string crudo, payload sensible en el log
tracer.start_span("checkout", attributes={"user_email": req.user.email})
log.info("charge", extra={"card": req.card_pan})

# ✅ right: tres señales, claves tipadas, correlación sin PII
with tracer.start_span("checkout", attributes={Attr.OperationSuccess.key: True}):
    log.info("charge", extra={"trace_id": trace_id, "amount": req.amount})
```

## GATES

- local: el del record `platform/observability` (analyze/test del módulo
  instrumentado) + smoke de export contra un collector de prueba
- CI: lo local + verificación de que la señal **llega** (span/log/métrica
  recibidos en el collector de prueba), no solo que se emite

Dogfood concreto: levantar un collector OTLP local efímero, ejecutar una
request al hello-service y verificar las tres señales recibidas con el
mismo trace id; luego buscar un email/tarjeta de prueba en los logs
emitidos y exigir cero coincidencias.

## LESSONS

- L1: Emitir no es entregar: sin verificar recepción en el backend, la
  instrumentación puede estar rota en silencio (doctrina del record
  `platform/observability`) → GATES

## RECEIPT

<!-- candidate_sha + risk tier + lenses + verdict — se emite con el primer
     dogfood ejecutado sobre un repo consumidor; este record sigue draft. -->
