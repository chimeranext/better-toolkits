# Conventions — Material UI + Next.js

SOURCES: [MUI Next.js integration](https://mui.com/material-ui/integrations/nextjs/) · [MUI skill material-ui-nextjs](https://github.com/mui/material-ui/tree/master/skills/material-ui-nextjs) · [MUI routing](https://mui.com/material-ui/integrations/routing.md)

## App Router (recomendado)
- `AppRouterCacheProvider` desde `@mui/material-nextjs/v<NN>-appRouter` (matchear major de Next), envolviendo bajo `<body>`.
- `enableCssLayer` si hay Tailwind/CSS Modules/CSS global.
- `useSearchParams` dentro de `<Suspense>`; nada `fallback={null}` para UI de layout (usar `Skeleton` con mismas dimensiones).

## Fonts (`next/font`)
- Roboto: `className={roboto.className}` en `<html>`; **no** `typography.fontFamily`.
- Custom: `variable` + `className={font.variable}` + tema `'use client'` con `typography.fontFamily: 'var(--font-…)'`.

## CSS variables / SSR
- `cssVariables:true`; `suppressHydrationWarning` en `<html>` al usar `colorSchemes`.

## Link (Next 16)
- Wrapper client `'use client'` que re-exporte `Link` de `next/link`; usar `component={Link}`.

## Cheat
- `AppRouterCacheProvider` (App) · `AppCacheProvider`/`DocumentHeadTags` (Pages).
