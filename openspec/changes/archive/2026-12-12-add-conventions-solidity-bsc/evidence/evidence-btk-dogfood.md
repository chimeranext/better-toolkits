# Evidence — btk-dogfood (task 2.1 add-conventions-solidity-bsc)

## Verificacion previa

- `git branch --show-current` → `platform/solidity-bsc`; `git rev-parse HEAD`
  → `b3792c0e4b006dd89ef89b495ba8d7a45095a2f8` (Draft PR #199).
- `git status --short` inicial: solo untracked MUI/Next.js ajenos e
  intocables (`openspec/changes/add-conventions-mui-nextjs/`,
  `openspec/specs/shared/conventions-mui-nextjs/`,
  `shared/conventions-mui-nextjs/`). No se tocaron. Sin commit ni push.

## Precedente seguido (diferencia vs lo asumido)

El contrato decia `_dogfood/` en raiz; el precedente real del repo es
`shared/references/conventions/_dogfood/{dart,docs-diagrams,dogfood_flutter,elixir,php,rust,typescript}/`.
Formato replicado (dart/rust/typescript): directorio por tecnologia con
fuente minima + test, manifiesto pineado, lockfile commiteado
(`pubspec.lock`/`Cargo.lock`; aqui `pnpm-lock.yaml`), `.gitignore` local de
artefactos, `receipt.md` (candidate/risk tier 1/lenses/gates/verdict/tree-check)
y `SHA256SUMS` (config+fuente+test, sin receipt/lock/.gitignore).
Ruta entregable: `shared/references/conventions/_dogfood/solidity-bsc/`.

## Archivos creados (9, artefactos out/cache/node_modules gitignored)

- `.gitignore` (`/out/ /cache/ /node_modules/ /broadcast/`)
- `foundry.toml` — `solc = "0.8.39"`, `evm_version = "paris"`,
  `auto_detect_solc = true` (R2 literal; pragma solido exacto `0.8.39`)
- `src/SaltProbe.sol` — constantes EIP-55 `REFERENCE`
  (`0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed`, vector oficial) y
  `USDC_BSC` (`0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d`), funcion pura
  `computeCreate2Address(salt, initCodeHash, deployer)`. Sin storage de
  fondos, sin llaves/secretos.
- `test/SaltProbe.t.sol` — 4 tests sin forge-std: determinismo, cambio de
  salt cambia direccion (R10), cambio de deployer, constantes R1.
- `script/readUsdcDecimals.mjs` — ethers v6, `JsonRpcProvider`
  `https://bsc-dataseed.bnbchain.org`, lee `decimals()` + chainId,
  `getAddress()` valida checksum EIP-55 (R6/R7/R1).
- `package.json` (`ethers: ^6.17.0`, `private`, type module),
  `pnpm-lock.yaml`, `receipt.md`, `SHA256SUMS` (5 archivos).

Desviacion declarada: sin forge-std/Soldeer — binario `soldeer` ausente en
el entorno (`soldeer: orden no encontrada`); cero dependencias Solidity
externas = compilable offline con solc cacheado. R3 no queda ejercitada.

## Versiones exactas

- forge/cast 1.10.1 (commit 7c15a1dd0ca75f2b4d6d7961ac55aacbe5cf6378)
- solc 0.8.39 cacheado: `~/.local/share/svm/0.8.39/solc-0.8.39`
  (no `~/.svm`); sin descargas necesarias
- evm_version `paris`
- node v26.8.2, pnpm 12.16.1, npm 11.19.1
- ethers 6.17.0 exacto instalado (`^6.17.0` en package.json + lockfile),
  instalado solo dentro del dogfood (`pnpm add ethers@^6`)

## Comandos y resultados (logs en logs-btk/, sinks a archivo, nunca null)

| Comando | Exit | Resumen |
|---|---|---|
| `forge build` | 0 | Compiling 2 files with Solc 0.8.39; evm_version=paris |
| `forge test -vv` | 0 | 4 passed, 0 failed, 0 skipped |
| `node --check script/readUsdcDecimals.mjs` | 0 | sin salida |
| `node script/readUsdcDecimals.mjs` | 0 | ver abajo |
| `sha256sum -c SHA256SUMS` | 0 | 5 archivos OK |
| `openspec validate add-conventions-solidity-bsc --type change --no-interactive` | 0 | `Change 'add-conventions-solidity-bsc' is valid` (2 warnings YAML preexistentes de rules.specs) |

Corrida fresca final consolidada (clean→build→test→check→ethers→sha):
`logs-btk/final-verify.log`, todos exit 0. Extra: variante
`auto_detect_solc=true` probada en copia temporal — forge 1.10.1 respeta el
pin `solc` y compila 0.8.39 (`logs-btk/forge-autodetect.log`), por eso se
conservo el `true` de R2. Cast previo de control: chainId 56, decimals 18.

Salida ethers exacta:
`{"rpcUrl":"https://bsc-dataseed.bnbchain.org","chainId":"56","usdc":"0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d","decimals":18}`

## Cambios en scope y decision tasks/status

- Record `platform/solidity-bsc/README.md`: solo seccion RECEIPT reemplazada
  (N/A → receipt real con fecha/comandos/versiones/cubre-no-cubre).
  Status sigue `draft`: los 6 records `platform/*` estan en draft y el
  precedente `_dogfood` no define criterio de promocion; no se promueve.
- `tasks.md` 2.1: marcada `[x]` SOLO porque forge build/test Y ethers
  corrieron verdes, con nota precisa de alcance: script node (no browser);
  browser payload+`ecrecover` (R5/R9/R11) NO ejercitado. Nota 1.x/S7.
- `references.md`: solo fila USDC BSC promovida `listed` →
  `verified (dogfood ethers on-chain decimals()=18 via BSC RPC, 2026-12-12)`.
  USDT sigue `listed` (no verificado por este dogfood).
- Verdict dogfood: APPROVE (tier 1) en su `receipt.md`.

## Incertidumbre residual

- R3/R4/R5/R9/R11 sin ejercitar (Soldeer, Podman rootless, firma Safe
  EIP-712/browser) — declarados no-cubre en receipt del dogfood y del record.
- `decimals()=18` es foto on-chain 2026-12-12 via RPC publico; puede rotar
  si el token puenteado cambia (por eso R7 manda verificar, no hardcodear).
- `logs-btk/` contenia archivos previos de otras rondas; los de esta corrida:
  `versions.log`, `forge-build.log`, `forge-test.log`, `forge-autodetect.log`,
  `pnpm-add-ethers.log`, `ethers-*.log`, `tree-check.log`,
  `openspec-validate.log`, `final-verify.log`.
