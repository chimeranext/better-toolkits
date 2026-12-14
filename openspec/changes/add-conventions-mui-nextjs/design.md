# Diseño — shared/conventions-mui-nextjs

## Decisión 1: fuente canónica
Base = skill oficial `material-ui-nextjs` (MUI v9) + mui.com/material-ui/integrations/nextjs. SOURCES registradas en `references.md`.

## Decisión 2: contenido del record
- **App Router:** `AppRouterCacheProvider` desde `@mui/material-nextjs/v<NN>-appRouter` (matchear major de Next); `enableCssLayer` si hay Tailwind/CSS global.
- **URL state:** `useSearchParams` dentro de `<Suspense>`; sin `fallback={null}` para UI de layout (usar `Skeleton`).
- **Fonts:** Roboto vía `className` en `<html>` (sin `typography.fontFamily`); custom fonts con `variable` + theme `'use client'`.
- **CSS variables/SSR:** `cssVariables:true` + `suppressHydrationWarning` con `colorSchemes`.
- **Link:** wrapper client de `next/link` para `component={Link}` en Next 16.
- **Cheat:** `AppRouterCacheProvider` (App) vs `AppCacheProvider`/`DocumentHeadTags` (Pages).

## Archivos
- `shared/conventions-mui-nextjs/README.md` (record principal).
- `openspec/changes/add-conventions-mui-nextjs/*` (este change).
