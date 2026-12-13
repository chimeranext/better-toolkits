# Receipt — dogfood solidity-bsc@0.1.0

- candidate: `shared/references/conventions/_dogfood/solidity-bsc/` pinned in `SHA256SUMS`
- risk tier: 1 (sample nuevo, sin fondos, sin llaves)
- lenses: forge build/test (R1 checksum EIP-55, R2 solc/evm pineados,
  R10 mecanica CREATE2/salt) + ethers v6 on-chain (R6 RPC BSC, R7 `decimals()`)
- gates (2026-12-12, forge 1.10.1, solc 0.8.39, evm_version paris, node v26.8.2,
  ethers 6.17.0 exacto instalado / `^6.17.0` en package.json + `pnpm-lock.yaml`):
  - `forge build` exit 0 — Compiling 2 files with Solc 0.8.39
  - `forge test -vv` exit 0 — 4 passed, 0 failed
  - `node --check script/readUsdcDecimals.mjs` exit 0
  - `node script/readUsdcDecimals.mjs` exit 0 —
    `{"rpcUrl":"https://bsc-dataseed.bnbchain.org","chainId":"56","usdc":"0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d","decimals":18}`
- verdict: APPROVE
- tree-check: `sha256sum -c SHA256SUMS` debe pasar al commitear; si un byte
  difiere, este receipt queda invalido hasta re-correr los gates.
- desviacion declarada: tests sin forge-std ni Soldeer (binario `soldeer`
  ausente en el entorno; cero dependencias Solidity externas mantiene el
  dogfood compilable offline con el solc cacheado). La convencion R3
  (Soldeer + `soldeer.lock` + `remappings.txt`) no queda ejercitada.
- no cubre: R4 Podman, R5/R9/R11 firma Safe/EIP-712/`ecrecover`/browser,
  R3 instalacion Soldeer. Solo se afirma lo ejecutado arriba.
- addendum 2026-12-12 (record 0.2.0): `foundry.toml` pinea ademas
  `optimizer = true`, `optimizer_runs = 200`, `via_ir = false` (R2
  extendida). Re-corridos con forge 1.10.1 / solc 0.8.39 / evm_version paris:
  `forge build` exit 0; `forge test -vv` exit 0 (4 passed, 0 failed);
  `forge config` muestra `optimizer = true`, `optimizer_runs = 200`,
  `via_ir = false`. `SHA256SUMS` actualizado para `foundry.toml`;
  `sha256sum -c SHA256SUMS` exit 0. No se ejercitan R12/R13 (sin forge-std
  ni fork en esta pasada).
