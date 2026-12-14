# Design — add-conventions-solidity-bsc

## Context

Ver `proposal.md` + `specs/`. Precondición: molde aplicado. El stack BSC es
EVM-compatible con Solidity ≥0.8; no se necesita nodo propio para las
convenciones (solo RPC público).

## Goals / Non-Goals

- Goals: record plataforma que impida los anti-patterns listados (checksum,
  solc, deps, Podman, RPC, decimales, firma Safe).
- Non-goals: correr un nodo BSC, auditar seguridad, hardhat.

## Decisions

1. **`platform/` sobre `frameworks/`.** El stack cruza Solidity + cadena BSC +
   toolchain Foundry; `frameworks/` es para app-frameworks de un lenguaje.
2. **`auto_detect_solc` + `evm_version` como RULE, no nota.** El build debe ser
   atribuible a una versión de solc; documentar el caso solc viejo (0.7.6) vs
   tests 0.8.x.
3. **RPC público canónico activo.** Context7 confirma
   `https://bsc-dataseed.bnbchain.org`; el host legacy `binance.org` queda como
   LESSONS, no como fuente viva.

## Risks / Trade-offs

- [Foundry/Soldeer rotan rápido] → pin + TTL 90 días.
- [Decimales USDT/USDC en BSC] → la regla es verificar `decimals()` on-chain,
  no hardcodear 18; BscScan como fuente de contexto.
- [Podman rootless variantes] → documentar `--userns=keep-id` y volumen `.svm`.

## Migration Plan

Aditivo: `platform/solidity-bsc/`. Rollback = borrarla.

## Open Questions

- Ninguna que cambie specs: versiones exactas se fijan en apply.
