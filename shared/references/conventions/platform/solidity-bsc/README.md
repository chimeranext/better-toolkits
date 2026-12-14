# convention: solidity-bsc
id: solidity-bsc · version: 0.2.0 · status: draft · level: platform
extracted_at: 2026-12-12 · ttl_expires: 2027-03-12
parent: none

## GOAL

Contratos Solidity ≥0.8 desplegados en BNB Smart Chain y testeados con Foundry
que compilan de forma reproducible (solc/evm_version/optimizer/via_ir
pineados), no se rompen al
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
| S11 | docs | Solidity docs — using-the-compiler: `settings.optimizer` (`enabled`, `runs`, `details`, `yulDetails`) y `settings.viaIR` quedan registrados en metadata y cambian el bytecode (fetch directo, 2026-12-12) | load-bearing | RULE R2 |
| S12 | context7 | Foundry Book (`/foundry-rs/book`) — fuzz testing (`testFuzz_*`, `vm.assume`/`bound`, `[fuzz] runs`/`seed`) e invariant testing (`invariant_*`, `targetContract`/`targetSelector`, handler) (Context7, 2026-12-12) | load-bearing | RULE R12 |
| S13 | context7 | Foundry Book (`/foundry-rs/book`) — fork testing: `forge test --fork-url <RPC>` y `--fork-block-number` para tests reproducibles contra estado real (Context7, 2026-12-12) | load-bearing | RULE R13 |
| S14 | docs | Slither (crytic/slither) — static analyzer para Solidity; `slither .` sobre proyecto Foundry, integrable en CI (fetch directo, 2026-12-12) | load-bearing | GATES (análisis estático) |
| S15 | listed | DeepWiki `argotorg/solidity` secciones 5.1–5.4, 6.2, 7.2, 7.4 — estructura y respuestas vía MCP oficial de DeepWiki (2026-12-12); fetch web directo 429 el 2026-12-12, contenido no verificado por esa vía | listed | Tabla de equivalencias (síntesis de consumidor; no sostiene por sí sola ninguna RULE) |

## RULES

- R1 [case-sensitive] Address literals en Solidity ≥0.8 usan checksum mixto
  EIP-55 válido o todo lowercase; nunca mal-checksumed (compilador no lo
  verifica sistemáticamente en todos los contextos) → S2.
- R2 [reproducible-build] `foundry.toml` fija `auto_detect_solc = true`,
  `evm_version` explícito, `optimizer` (enabled) y `optimizer_runs` explícitos,
  y `via_ir` explícito (`true`/`false` consciente). `settings.optimizer.*` y
  `viaIR` quedan en metadata y cambian el bytecode desplegado: un build sin
  ese pin no es reproducible aunque solc coincida. Si se ajustan detalles del
  optimizador Yul, commitearlos también (p. ej. `optimizer_details`). Escribir
  el caso donde un contrato compila con solc viejo (p. ej. 0.7.6) mientras
  tests/scripts usan 0.8.x — el build debe ser atribuible a una versión de
  solc **y** a una configuración de optimizador → S3, S11.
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
- R12 [property-testing] Las reglas puras del dominio que ya exigen
  determinismo (R10 salt único, R1 checksum, R7 decimales leídos on-chain) se
  cubren con propiedades, no solo con ejemplos: fuzz de Foundry
  (`testFuzz_*` con parámetros, `vm.assume`/`bound`, `[fuzz] runs` y `seed`
  pineados en `foundry.toml`) e invariantes `invariant_*`
  (`targetContract`/`targetSelector` + handler) donde importan secuencias de
  llamadas. Pinear versión de forge + config de fuzz: el seed por sí solo no
  garantiza los mismos inputs → S12.
- R13 [semantic-replay] Todo cambio que dependa de estado real de cadena
  (contratos desplegados, estado BSC) lleva test de fork/replay contra la red
  objetivo pineado a bloque (`forge test --fork-url <RPC_BSC>
  --fork-block-number <N>`; RPC por env, nunca key en repo). En CI corre como
  job separado tras los checks básicos; `v=1` pre-validada sigue SOLO en
  fork (R5/R9) → S13.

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
# ❌ wrong: solc auto-detect sin evm_version ni optimizer pineados (R2)
[profile.default]
auto_detect_solc = true

# ✅ right: solc + evm_version + optimizer/via_ir explícitos (R2)
[profile.default]
auto_detect_solc = true
evm_version = "paris"   # BSC es compatible EVM; pinear lo que usan los contratos
optimizer = true
optimizer_runs = 200
via_ir = false          # pipeline legacy consciente; true solo si se mide/justifica
```

```solidity
// ❌ wrong: un solo ejemplo de cambio de salt (R10) sin propiedad (R12)
function testSaltChangeChangesAddress() public { /* un par concreto */ }

// ✅ right: propiedad fuzz — todo par de salts distintos cambia la dirección
function testFuzz_SaltChangeChangesAddress(bytes32 a, bytes32 b) public {
    vm.assume(a != b);
    assertTrue(probe.computeCreate2Address(a, INIT_HASH, deployer)
        != probe.computeCreate2Address(b, INIT_HASH, deployer));
}
```

```bash
# ❌ wrong: test que depende de estado BSC vivo sin bloque pineado (R13)
forge test --fork-url https://bsc-dataseed.bnbchain.org

# ✅ right: fork BSC pineado a bloque, RPC por env (R13)
forge test --fork-url "$BSC_RPC_URL" --fork-block-number 12345678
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

## Internals del repo del compilador (no aplican al consumidor)

El repo del compilador se testea a sí mismo; el consumidor de contratos no
reutiliza esa infraestructura tal cual. Equivalencia por tema auditado:

| Tema DeepWiki (`argotorg/solidity`) | Equivalente de consumidor o N/A |
|---|---|
| 5 Testing framework (marco) | Aplica vía Foundry: `forge test` + fuzz/invariant (R12). |
| 5.1 Test infrastructure | N/A: infraestructura C++ interna de solc; el consumidor usa forge. |
| 5.2 Semantic testing system | Aplica como replay/fork contra la red objetivo (R13) + propiedades (R12); el sistema interno no se reutiliza tal cual. |
| 5.3 EVM simulation for testing | Aplica como EVM de referencia de forge (test in-memory) y fork BSC (R13); el host de simulación interno no se reutiliza. |
| 5.4 Fuzzing and property testing | Aplica como fuzz/invariant de Foundry (R12); los fuzzers internos del compilador prueban solc, no contratos del consumidor. |
| 6.2 CI/CD pipeline | N/A como pipeline ajeno; sí aplica la paridad de toolchain en CI (gate nuevo en GATES). |
| 7.2 Command-line testing and analysis | Aplica como gates de CLI del consumidor: `forge test` + análisis estático (GATES). |
| 7.4 Yul optimizer phaser tool | N/A como herramienta interna de búsqueda; al consumidor le aplica pinnear optimizer/Yul (R2). |

DeepWiki queda citado solo como fuente listed (S15: fetch web 429 el
2026-12-12, contenido no verificado por esa vía). Las equivalencias de arriba
son síntesis de consumidor apoyadas en S11–S14; ninguna RULE se apoya en
contenido DeepWiki no verificado.

## GATES

- local: `forge build` + `forge test` (subset tocado, incluidos fuzz/invariant
  de R12 cuando existan) con solc/evm_version/optimizer/via_ir pineados (R2);
  grep de checksum en archivos tocados
  (`grep -rlE '0x[0-9a-fA-F]{40}' src/` + validación EIP-55); `grep -lE
  'key|secret|0x[a-fA-F]{64}' .env*` para detectar secretos.
- CI: lo local + `soldeer install` y verificar `soldeer.lock` + `remappings.txt`
  commiteados; `forge script` dry-run sobre fork con `v=1` SOLO en CI de
  simulación; `grep -r "SALT\|NONCE"` para detectar reuso de salt (R10).
- CI (paridad de toolchain): versión de forge pineada explícita e idéntica
  entre CI y local (nunca `latest`): imprimir `forge --version` en ambos y
  fallar si difiere de la pineada en el repo.
- CI (análisis estático): gate de análisis estático sobre los contratos
  (p. ej. `slither .`, S14). Toda exclusión/supresión va justificada y
  documentada en el repo (detector, archivo y motivo); una exclusión
  silenciada cuenta como hallazgo, no como pase.
- CI (fork/replay): si aplica R13, job de fork separado y posterior a los
  checks básicos, con `--fork-url` (RPC por env) y `--fork-block-number`
  pineado; nunca en el job básico ni con `latest` de bloque.

## LESSONS

- L1 (2026-12-12) Context7 del BNB docs lista `https://bsc-dataseed.bnbchain.org`
  como host público canónico; el host legacy `bsc-dataseed.binance.org` ya no
  figura en la lista oficial — usar el canónico activo → R6.
- L2 (2026-12-12) Context7 no confirma directamente decimales de USDC/USDT en
  BSC; BscScan muestra 18 para los puenteados (0x55d398… USDT, 0x8ac76a…
  USDC). La regla no es hardcodear 18, es "verificar `decimals()`" → R7.
- L3 (2026-12-12) Auditoría DeepWiki vía MCP oficial (S15, listed): faltaban
  en el record el pin de optimizer/via_ir (R2), las propiedades fuzz/invariant
  (R12), el replay sobre fork como gate (R13) y la paridad forge CI==local +
  análisis estático en GATES. La infra interna del compilador (5.1, 7.4) no
  se copia: se mapea o se declara N/A en la tabla de equivalencias.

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

Addendum 2026-12-12 (auditoría DeepWiki, S15 listed): versión 0.2.0 — minor
porque suma obligaciones nuevas sin romper las existentes (R2 extendida con
pin de optimizer/`via_ir`, R12 de propiedades y R13 de replay/fork, gates de
paridad de forge y de análisis estático); el status sigue `draft`. Dogfood:
`foundry.toml` ahora pinea además `optimizer = true`,
`optimizer_runs = 200` y `via_ir = false`; re-corridos `forge build` (exit 0)
y `forge test -vv` (exit 0, 4/4) y actualizado `SHA256SUMS`
(`sha256sum -c` exit 0). Evidencia completa y respuestas DeepWiki vía MCP en
`openspec/changes/add-conventions-solidity-bsc/evidence/evidence-btk-deepwiki.md`.
R12/R13 y los gates nuevos quedan como reglas del record: no se ejercitaron
en el dogfood (sin forge-std ni fork en esta pasada).
