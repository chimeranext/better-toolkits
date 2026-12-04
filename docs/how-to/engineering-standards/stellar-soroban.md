# Stellar / Soroban — nota operativa (español)

Nota para operadores. Los estándares canónicos (SSOT) están en inglés en:

- `shared/references/engineering-standards/stellar-typescript-conventions.md` (**STC**)
- `shared/references/engineering-standards/soroban-rust-conventions.md` (**SOR**)

Índice maestro: `shared/references/engineering-standards/index.md`.

## Cuándo usar cada uno

| Capa | Estándar | Foco |
| --- | --- | --- |
| Frontend / Node cliente | **STC** | Un solo config SDK, Horizon+RPC, `contract.Client`, sin mezclar ops clásicas + contrato en un tx, UX de wallet, SDK en `packages/stellar` (DSMS) |
| Contratos Rust Wasm | **SOR** | `#![no_std]`, `wasm32v1-none`, `stellar contract build`, constructor, `require_auth`, TTL/eventos/errores, `testutils` |

## Fuentes oficiales (agentes)

- Docs: https://developers.stellar.org/docs — MCP: https://developers.stellar.org/mcp
- Skills: https://github.com/stellar/stellar-dev-skill (`dapp`, `smart-contracts`, `data`, `standards`)
- Raven MCP: https://raven.stellar.org/mcp — repo: https://github.com/stellar-experimental/stellar-raven

## SEP en flujos de receptor / anchor

Para onboarding o desembolso con anchor: contexto **SEP-10** (auth) y **SEP-24**
(deposit/withdraw) en el cliente (**STC**); lógica on-chain en contratos (**SOR**).
No duplicar texto SEP en el repo — enlazar `skills/standards/` y documentación Stellar.

## Relación con otros estándares del monorepo

- **DSMS** — el SDK Stellar no vive en capas UI/use-case.
- **QT4L** — invariantes de wallet y contrato deben tener prueba automatizada donde aplique.
- **Jidoka** — fallo de simulación RPC o auth en contrato = parar y registrar causa raíz, no “probar en mainnet”.