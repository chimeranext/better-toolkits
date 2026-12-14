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

- [x] 2.1 Dogfood: sample Solidity + Foundry (build/test) + ethers v6 en
  browser (payload + `ecrecover`) con receipt y tree-check
  Ejecutado al 2026-12-12 en
  `shared/references/conventions/_dogfood/solidity-bsc/`: `forge build`
  exit 0 (solc 0.8.39/paris), `forge test -vv` exit 0 (4/4) y script ethers v6
  (node, no browser) `readUsdcDecimals.mjs` exit 0 con chainId 56 y USDC BSC
  `decimals()` = 18 on-chain; receipt en el record + `receipt.md`/
  `SHA256SUMS` del dogfood (`sha256sum -c` exit 0). Alcance ejecutado segun
  el contrato subordinate: la parte browser payload+`ecrecover` (R5/R9/R11)
  NO quedo ejercitada y sigue fuera del receipt. Nota 1.x/S7: el dogfood
  confirma on-chain decimales=18 solo para USDC BSC (2026-12-12); USDT sigue
  `listed` en references.md.
- [x] 2.2 Correr `openspec validate add-conventions-solidity-bsc --type change` y
  verificar que pasa
- [x] 2.3 Auditoría DeepWiki `argotorg/solidity` (5.1–5.4, 6.2, 7.2, 7.4) vía MCP
  oficial: extender R2 (pin optimizer/`via_ir`), agregar R12
  (fuzz/invariant) y R13 (replay/fork), gates de paridad forge CI==local y de
  análisis estático, tabla de equivalencias consumidor vs internals, pin de
  optimizer en el dogfood re-verificado (build/test/SHA). Evidencia en
  `evidence/evidence-btk-deepwiki.md`. Record sube a 0.2.0 (minor), status
  sigue `draft`.
