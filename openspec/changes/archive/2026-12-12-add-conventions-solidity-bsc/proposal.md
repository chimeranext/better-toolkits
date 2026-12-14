# Proposal — add-conventions-solidity-bsc

Change ID: `add-conventions-solidity-bsc`

## Why

El stack Solidity + BNB Smart Chain cruza un lenguaje (Solidity ≥0.8), una
cadena (BSC, EVM-compatible) y un toolchain (Foundry + ethers v6). Sin record,
los aprendices repiten bugs conocidos: addresses mal-checksumed (EIP-55),
dependencias clonadas a mano en `lib/`, `evm_version` sin pinear, builds de
Podman que escriben en `/root`, RPC legacy o API keys en frontend, decimales de
USDT/USDC asumidos como 6 en BSC (son 18), y firma de transacciones Safe con
`v=1` en mainnet o llave privada expuesta. El record fija reglas verificables
con fuente pineada.

## What Changes

- Rama `platform/solidity-bsc/` (NO hijo de `language/solidity`: el stack abarca
  lenguaje + cadena + toolchain — `frameworks/` es para app-frameworks sobre un
  lenguaje): `README.md` (record plataforma) con SOURCES context7 BNB Chain docs
  (JSON-RPC endpoints, wallet config, mainnet chainID 56) load-bearing; EIP-55
  checksum; Foundry Book (`foundry.toml`); Soldeer docs (`soldeer.lock`,
  remappings); Podman rootless (`--userns=keep-id`); EIP-712 + Safe `{Tx}`;
  BscScan USDT/USDC (18 decimales); incidente de reuso de `IMPL_SALT`.
- RULES por mecanismo: case-sensitive (checksum, env vars), reproducible-build
  (solc/evm_version), dependency-management (Soldeer), sandbox (Podman rootless),
  signing (EIP-712, `v=1` solo fork, firma local de owner), rpc (público BSC,
  sin API keys en frontend), erc20 (decimales BSC), unique-salt (CREATE2).
- GATES: `forge build` + `forge test` con pins; grep de checksum; `soldeer.lock`
  commiteado; `forge script` dry-run sobre fork con `v=1` solo en CI de
  simulación.

## Capabilities

### New Capabilities

- `shared/conventions-solidity-bsc`: record `platform/solidity-bsc` con reglas
  verificables de Solidity/BSC/Foundry/ethers v6.

### Modified Capabilities

- (vacío)

## Impact

- Afecta: `shared/references/conventions/platform/solidity-bsc/` (nuevo).
- Sistemas: Foundry (forge build/test/script), Soldeer, Podman rootless, ethers
  v6, RPC BSC público.
- Non-goals: operar un nodo BSC; auditar seguridad de contratos; delegación de
  gas; integración con hardhat.
- Éxito verificable: `openspec validate --change add-conventions-solidity-bsc`
  pasa; ninguna RULE cita el host legacy `bsc-dataseed.binance.org` como
  canónico; cada RULE traza a fuente pineada.
