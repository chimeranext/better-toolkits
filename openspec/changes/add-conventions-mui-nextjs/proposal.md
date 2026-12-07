# Propuesta — convenciones MUI + Next.js (frameworks)

## Problema
No existe un record de convenciones para **Material UI + Next.js** en `shared/conventions-*`. Las apps consumidoras (p.ej. PuraVida) necesitan reglas verificables de integración (cache provider de Emotion, `next/font`, `useSearchParams`+`Suspense`, CSS layers, `component={Link}` en Next 16) para no romper SSR/streaming.

## Objetivo
Añadir `shared/conventions-mui-nextjs` con las convenciones derivadas de las fuentes oficiales (mui.com/material-ui/integrations/nextjs y el skill `material-ui-nextjs`).

## Alcance
- Record `shared/conventions-mui-nextjs` (espec principal).
- Change delta con requirements/scenarios.

## Fuera de alcance
- No edita el repo PuraVida (eso es del consumidor).
