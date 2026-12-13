# convention: solidity-bsc
id: solidity-bsc · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-12 · ttl_expires: 2027-03-12
parent: none

## GOAL

Contratos Solidity ≥0.8 desplegados en BNB Smart Chain y testeados con Foundry
que compilan de forma reproducible (solc/evm_version pineados), no se rompen al
rotar RPC o dependencias, no exponen llave privada ni API keys, y firman
transacciones Safe con EIP-712 correcto y firma local de propietario.

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | context7 | BNB Chain docs — JSON-RPC endpoints y wallet config (docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/ + wallet-configuration), mainnet chainID 0x38/56, `https://bsc-dataseed.bnbchain.org` | load-bearing | RULE R6 |
| S2 | docs | EIP-55 mixed-case address checksum (eips.ethereum.org/EIPS/eip-55) | load-bearing | RULE R1, R8 |
| S3 | docs | Foundry Book — `foundry.toml` reference (`auto_detect_solc`, `evm_version`, `build` profile) | load-bearing | RULE R2 |
| S4 | docs | Soldeer docs (soldeer.com) — install, remappings, `soldeer.lock` | load-bearing | RULE R3 |
| S5 | docs | Podman rootless docs — `--userns=keep-id`, volumes, /root policy | load-bearing | RULE R4 |
| S6 | docs | EIP-712 typed data + Safe `{Tx}` domain separator (chainId, verifyingContract, `v=1` pre-validada) | load-bearing | RULE R5, R9 |
| S7 | docs | BscScan token contract pages — BSC bridged USDT/USDC decimales=18 vs 6 en Ethereum | load-bearing | RULE R7 |
| S8 | repo | Incidente: reuso de `IMPL_SALT`/nonce CREATE2 provocó colisión de redeploy (sin locator verificable en este repo al 2026-12-12) | load-bearing | RULE R10 |
| S9 | docs | Safe `execTransaction` + firma local de propietario (`cast wallet sign`/keystore, `ecrecover`) | load-bearing | RULE R11 |
| S10 | docs | POSIX shells — namespace de variables de entorno case-sensitive | load-bearing | RULE R8 |

## RULES

- R1 [case-sensitive] Address literals en Solidity ≥0.8 usan checksum mixto
  EIP-55 válido o todo lowercase; nunca mal-checksumed (compilador no lo
  verifica sistemáticamente en todos los contextos) → S2.
- R2 [reproducible-build] `foundry.toml` fija `auto_detect_solc = true` **y**
  `evm_version` explícito. Documentar el caso donde un contrato compila con
  solc viejo (p. ej. 0.7.6) mientras tests/scripts usan 0.8.x — el build debe
  ser atribuible a una versión de solc → S3.
- R3 [dependency-management] Dependencias de Foundry (p. ej. `forge-std`) se
  instalan con **Soldeer**, no clonando a mano en `lib/`. Commitear
  `soldeer.lock` y `remappings.txt`; nunca commitear `lib/` → S4.
- R4 [sandbox] Builds/tests de Foundry corren en Podman **rootless** con
  `--userns=keep-id` y volumen de cache `.svm`; nunca escribir en `/root` ni
  exponer host → S5.
- R5 [signing] Construir el domain separator EIP-712 correcto (chainId, 
  verifyingContract) y el hash `{Tx}` para firmar transacciones de Safe;
  `v=1` pre-validada SOLO en simulación/fork, nunca en mainnet → S6.
- R6 [rpc] Usar RPC público de BSC (`https://bsc-dataseed.bnbchain.org`); en
  browser evitar CORS con proxy / `VITE_RPC_URL`; nunca meter API keys en el
  frontend → S1.
- R7 [erc20] En BSC, el USDC/USDT puenteados tienen **18 decimales** (no 6
  como Ethereum). Verificar SIEMPRE `decimals()` on-chain, nunca asumir → S7.
- R8 [case-sensitive] Variables de entorno de nombres exactos y case-sensitive
  (`OWNER_EOA`, `SALT_NONCE`); valores de address con checksum. Comentario
  inline cuando algo dependa de mayúsculas → S10, S2.
- R9 [signing-eip712] No usar `v=1` con firma pre-validada fuera de fork; la
  construcción del `{Tx}` hash debe coincidir exactamente con la del Safe
  (nonce, to, value, data, operation, safeTxGas, baseGas, gasPrice, gasToken,
  refundReceiver) → S6.
- R10 [unique-salt] CREATE2 no reutiliza el mismo `IMPL_SALT`/nonce dos veces
  (fail si se reusa) → S8.
- R11 [local-signing] Nunca exponer llave privada en web/CLI; la firma de la
  `execTransaction` del Safe la hace el owner O su localhost con `cast wallet
  sign`/keystore; la UI solo genera el payload y verifica `ecrecover` → S9.

## COUNTEREXAMPLES

```solidity
// ❌ wrong: address mal-checksumed (R1) — difiere del checksum EIP-55 válido
address constant SAFE = 0x5AAeb6053F3E94C9b9A09f33669435E7Ef1BeAed;

// ✅ right: checksum mixto EIP-55 válido (vector oficial EIP-55)
address constant SAFE = 0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed;
// o todo lowercase consistente:
address constant SAFE = 0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed;
```

```toml
# ❌ wrong: solc auto-detect sin evm_version pineado (R2)
[profile.default]
auto_detect_solc = true

# ✅ right: solc + evm_version explícitos
[profile.default]
auto_detect_solc = true
evm_version = "paris"   # BSC es compatible EVM; pinear lo que usan los contratos
```

```bash
# ❌ wrong: clonar dependencia a mano en lib/ (R3)
git clone https://github.com/foundry-rs/forge-std lib/forge-std

# ✅ right: Soldeer
soldeer install forge-std

# ❌ wrong: escribir en /root en Podman rootless (R4)
podman run --rm -v $PWD:/src -w /src ghcr.io/foundry-rs/foundry:latest forge test

# ✅ right: rootless + userns keep-id + cache .svm
podman run --rm --userns=keep-id -v $PWD:/src -w /src \
  -v $PWD/.svm:/.svm ghcr.io/foundry-rs/foundry:latest forge test
```

```solidity
// ❌ wrong: asumir 6 decimales (estilo Ethereum) para USDT en BSC (R7)
uint256 amount = userAmount * 1e6;

// ✅ right: verificar decimals() on-chain
function _decimals(address token) internal view returns (uint8) {
    return IERC20(token).decimals(); // BSC USDT/USDC → 18
}
uint256 amount = userAmount * 10 ** _decimals(usdt);
```

```bash
# ❌ wrong: nombre de env var incorrecto en mayúsculas (R8)
export owner_eoa=0x...   # no coincide con OWNER_EOA

# ✅ right: nombre exacto + checksum (R8)
export OWNER_EOA=0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed
```

## GATES

- local: `forge build` + `forge test` (subset tocado) con solc/evm_version
  pineados; grep de checksum en archivos tocados
  (`grep -rlE '0x[0-9a-fA-F]{40}' src/` + validación EIP-55); `grep -lE
  'key|secret|0x[a-fA-F]{64}' .env*` para detectar secretos.
- CI: lo local + `soldeer install` y verificar `soldeer.lock` + `remappings.txt`
  commiteados; `forge script` dry-run sobre fork con `v=1` SOLO en CI de
  simulación; `grep -r "SALT\|NONCE"` para detectar reuso de salt (R10).

## LESSONS

- L1 (2026-12-12) Context7 del BNB docs lista `https://bsc-dataseed.bnbchain.org`
  como host público canónico; el host legacy `bsc-dataseed.binance.org` ya no
  figura en la lista oficial — usar el canónico activo → R6.
- L2 (2026-12-12) Context7 no confirma directamente decimales de USDC/USDT en
  BSC; BscScan muestra 18 para los puenteados (0x55d398… USDT, 0x8ac76a…
  USDC). La regla no es hardcodear 18, es "verificar `decimals()`" → R7.

## RECEIPT

2026-12-12 — dogfood ejecutado en
`shared/references/conventions/_dogfood/solidity-bsc/` (precedente
`_dogfood/`: `receipt.md` + `SHA256SUMS` + `.gitignore` local + lockfile).
Status: sigue `draft` (todos los records `platform/*` del indice estan en
draft y el precedente `_dogfood` no define criterio de promocion a `active`;
con receipt verde tampoco se promueve).

- Versiones: forge/cast 1.10.1 (sha 7c15a1d), solc 0.8.39 pineado en
  `foundry.toml` (`solc` + pragma exacto; cache local
  `~/.local/share/svm/0.8.39/solc-0.8.39`), `evm_version = "paris"`,
  `auto_detect_solc = true` (R2; verificado empiricamente: forge 1.10.1
  compila con Solc 0.8.39 con ese pin), node v26.8.2, ethers `^6.17.0`
  (6.17.0 exacto instalado, `pnpm-lock.yaml` en el dogfood).
- Comandos (cwd `_dogfood/solidity-bsc/`, `PATH` con `~/.foundry/bin`):
  `forge build` → exit 0, "Compiling 2 files with Solc 0.8.39";
  `forge test -vv` → exit 0, 4 passed / 0 failed (determinismo CREATE2,
  cambio-al-cambiar-salt R10, cambio-al-cambiar-deployer, constantes
  EIP-55 R1 REFERENCE/USDC_BSC);
  `node --check script/readUsdcDecimals.mjs` → exit 0;
  `node script/readUsdcDecimals.mjs` → exit 0,
  `{"rpcUrl":"https://bsc-dataseed.bnbchain.org","chainId":"56","usdc":"0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d","decimals":18}`;
  `sha256sum -c SHA256SUMS` → exit 0 (5 archivos OK).
  `openspec validate add-conventions-solidity-bsc --type change --no-interactive`
  se corro tras el dogfood (ver tasks 2.2).
- Cubre: R1 (literales EIP-55 validos compilan y `getAddress()` no lanza),
  R2 (build reproducible atribuible a solc 0.8.39/paris), R6 (RPC canonico
  responde, chainId 56), R7 (USDC BSC `decimals()` = 18 leido on-chain el
  2026-12-12; nunca asumido), R10 (mecanica CREATE2/salt determinista;
  sin afirmar el incidente S8).
- No cubre: R3 (sin forge-std/Soldeer: binario `soldeer` ausente; dogfood
  con cero dependencias Solidity externas, desviacion declarada en el
  `receipt.md` del dogfood), R4 Podman, R5/R9/R11 firma Safe/EIP-712/
  `ecrecover`/browser. Verdict del dogfood: APPROVE (tier 1).
