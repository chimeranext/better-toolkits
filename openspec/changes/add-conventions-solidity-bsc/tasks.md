# Tasks — add-conventions-solidity-bsc

## 1. Record platform/solidity-bsc

- [x] 1.1 Escribir `platform/solidity-bsc/README.md` (SOURCES context7 BNB docs
  pineadas + EIP-55 + Foundry Book + Soldeer + Podman + EIP-712/Safe +
  BscScan) y verificar que ninguna RULE cita `bsc-dataseed.binance.org` como
  canónico
- [x] 1.2 Declarar GATES (`forge build` + `forge test` con solc/evm_version
  pineados + grep checksum + `soldeer.lock` commiteado + `v=1` solo en fork)
  y verificar subset local⊂CI
- [x] 1.3 Fijar RULES de firma (EIP-712 domain separator, `{Tx}` hash, `v=1`
  solo fork, firma local de owner con `cast wallet sign`) y decimales (verificar
  `decimals()` on-chain)

## 2. Dogfood y cierre

- [ ] 2.1 Dogfood: sample Solidity + Foundry (build/test) + ethers v6 en
  browser (payload + `ecrecover`) con receipt y tree-check
  Pendiente al 2026-12-12: no existe `_dogfood/solidity-bsc/`; RECEIPT sigue N/A.
- [x] 2.2 Correr `openspec validate add-conventions-solidity-bsc --type change` y
  verificar que pasa
