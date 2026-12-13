# Spec Delta — shared/conventions-solidity-bsc

## Purpose

Ejemplar de rama `platform/`: convenciones Solidity + BNB Smart Chain + Foundry
+ ethers v6 con reglas verificables (checksum, solc, deps, Podman, RPC,
decimales, firma Safe).

## ADDED Requirements

### Requirement: Record platform/solidity-bsc con reglas verificables

El sistema SHALL proveer `platform/solidity-bsc/README.md` v0.1.0 `draft` con
SOURCES: context7 BNB Chain docs (JSON-RPC endpoints, mainnet chainID 56)
load-bearing y references pineadas (EIP-55, Foundry Book, Soldeer, Podman,
EIP-712/Safe, BscScan); ninguna RULE SHALL citar `bsc-dataseed.binance.org`
como canónico.

#### Scenario: Host RPC legacy rechazado

- **WHEN** una RULE cita `bsc-dataseed.binance.org` como host canónico
- **THEN** la revisión la devuelve (docs oficiales listan
  `bsc-dataseed.bnbchain.org`)

### Requirement: Gates Foundry pineados

El sistema SHALL fijar `auto_detect_solc` + `evm_version` explícitos y gates
`forge build`/`forge test`; `soldeer.lock` + `remappings.txt` commiteados;
`v=1` pre-validada SOLO en simulación/fork.

#### Scenario: v=1 fuera de fork flaggeado

- **WHEN** una config usa `v=1` fuera de simulación/fork
- **THEN** el gate la marca (nunca usar pre-validada en mainnet)

### Requirement: Reglas de exactitud y seguridad

El sistema SHALL exigir checksum EIP-55 o todo lowercase, verificar
`decimals()` on-chain (BSC USDT/USDC 18), y firma local de propietario
(`cast wallet sign`/keystore; la UI solo genera payload y verifica
`ecrecover`).

#### Scenario: Llave privada en frontend flaggeada

- **WHEN** un frontend contiene una llave privada o API key
- **THEN** el gate la flaggea (grep de secretos)
