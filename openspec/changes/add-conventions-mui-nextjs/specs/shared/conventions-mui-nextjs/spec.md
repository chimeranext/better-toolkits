# Spec Delta — shared/conventions-mui-nextjs

## Purpose

Convenciones de framework para **Material UI + Next.js** (App/Pages Router), derivadas del skill oficial de MUI y su documentación de integración.

## ADDED Requirements

### Requirement: Cache provider de App Router

El sistema SHALL requerir `AppRouterCacheProvider` desde `@mui/material-nextjs/v<NN>-appRouter` (donde `<NN>` es el major de Next), envolviendo bajo `<body>`, con `enableCssLayer` si se combina con Tailwind/CSS Modules/CSS global.

#### Scenario: Major desalineado
- **WHEN** el import usa un `v<NN>-appRouter` que no matchea el major de Next
- **THEN** la revisión lo devuelve (debe usar el sufijo del major correcto).

### Requirement: URL state con Suspense

El sistema SHALL usar `useSearchParams` dentro de `<Suspense>`; no `fallback={null}` para UI que ocupa layout.

#### Scenario: Fallback que causa layout shift
- **WHEN** un filtro/toolbar usa `fallback={null}`
- **THEN** se exige `Skeleton` con mismas dimensiones.

### Requirement: Fuentes next/font

El sistema SHALL aplicar Roboto vía `className` en `<html>` sin setear `typography.fontFamily`; custom fonts con `variable` + tema `'use client'`.

#### Scenario: Roboto sin double-declare
- **WHEN** se declara Roboto vía `className` en `<html>`
- **THEN** la revisión exige no setear `typography.fontFamily` (evita doble fuente).

### Requirement: CSS theme variables y SSR

El sistema SHALL usar `cssVariables:true` y `suppressHydrationWarning` cuando se usa `colorSchemes`.

#### Scenario: Hydration warning con colorSchemes
- **WHEN** `AppProvider` usa `colorSchemes`
- **THEN** `<html>` lleva `suppressHydrationWarning` con `cssVariables:true`.

### Requirement: Link (component prop) en Next 16

El sistema SHALL requerir un wrapper client de `next/link` para `component={Link}` (evita "Functions cannot be passed directly to Client Components").

#### Scenario: component prop desde client boundary
- **WHEN** un componente server usa `component={Link}`
- **THEN** la revisión exige un wrapper `'use client'` que re-exporte `Link` de `next/link`.

### Requirement: Cheat provider

El sistema SHALL distinguir `AppRouterCacheProvider` (App) de `AppCacheProvider`/`DocumentHeadTags` (Pages).

#### Scenario: Router equivocado
- **WHEN** la app usa App Router pero el record cita `AppCacheProvider`/`DocumentHeadTags`
- **THEN** la revisión lo devuelve exigiendo `AppRouterCacheProvider`.
