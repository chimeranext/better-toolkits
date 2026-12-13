# Evidence — btk-solidity (slice 3, better-toolkits)

Worker TUI opencode, modo directo, sin subagents. Contrato:
`/tmp/opencode/bsc-recovery-orchestration/subordinate-btk-solidity.md`.
Fecha: 2026-12-12. **Sin commits, sin push, sin PR** (ver §6).

Repo: `/home/kvttvrsis/Documentos/GitHub/chimeranext/better-toolkits`
Logs StS (stdout+stderr combinados a archivo, nunca a null device):
`/tmp/opencode/bsc-recovery-orchestration/logs-btk/`
(status-before, status-after-branch, status-after, precedent-gitlog,
precedent-show, validator-discovery, selfcheck, selfcheck2,
address-fix-check, openspec-validate-baseline, openspec-validate-after-edits,
openspec-validate-final, openspec-validate-literal-change-flag,
mui-before.sha256, mui-after.sha256, mui-compare.log)

## 1. Rama creada y git status antes/después

- Antes (`logs-btk/status-before.log`): `## main...origin/main` @ `3e110244`,
  untracked: `openspec/changes/add-conventions-mui-nextjs/`,
  `openspec/changes/add-conventions-solidity-bsc/`,
  `openspec/specs/shared/conventions-mui-nextjs/`,
  `shared/conventions-mui-nextjs/`,
  `shared/references/conventions/platform/solidity-bsc/`.
- Rama: `git switch -c platform/solidity-bsc` (`logs-btk/branch-create.log`:
  "Cambiado a nueva rama 'platform/solidity-bsc'"). Sin conflicto.
- Después del switch (`logs-btk/status-after-branch.log`): los 5 untracked
  sobrevivieron intactos en la rama nueva.
- Final (`logs-btk/status-after.log`):
  ```
  ## platform/solidity-bsc
   M shared/references/conventions/README.md
  ?? openspec/changes/add-conventions-mui-nextjs/
  ?? openspec/changes/add-conventions-solidity-bsc/
  ?? openspec/specs/shared/conventions-mui-nextjs/
  ?? shared/conventions-mui-nextjs/
  ?? shared/references/conventions/platform/solidity-bsc/
  ```
  Diff tracked: `shared/references/conventions/README.md | 1 +` (solo la fila
  de índice, §4). El resto del trabajo queda untracked dentro de los directorios
  claimed de solidity-bsc (más los de MUI, ajenos e intactos).

## 2. Qué verifiqué por fuente (Context7: SÍ disponible)

Leídos completos: `proposal.md`, `design.md`, `tasks.md`, `references.md`,
`specs/shared/conventions-solidity-bsc/spec.md`, el record
`shared/references/conventions/platform/solidity-bsc/README.md`, el reporte
previo `/tmp/opencode/conventions-solidity-bsc-report.md`, el molde
`shared/references/conventions/_template.md` y el índice
`shared/references/conventions/README.md`.

Estado por fuente tras esta revisión:

| Fuente | Estado | Evidencia |
|---|---|---|
| S1 BNB Chain docs (RPC/wallet) | **verified (Context7 `/websites/bnbchain`)** | Query 1 devolvió la lista oficial mainnet chainID 0x38/56 con `https://bsc-dataseed.bnbchain.org` primera y wallet config (RPC, chainID 56, BNB, bscscan.com). Confirma R6 y L1. |
| S2 EIP-55 | **verified (fetch directo)** | `webfetch https://eips.ethereum.org/EIPS/eip-55` OK; la página lista los vectores de test oficiales (`0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed`, etc.). Usados para corregir el COUNTEREXAMPLE (§5). |
| S3 Foundry Book | **verified (Context7 `/foundry-rs/book`)** | Resuelto vía `resolve-library-id` (Foundry, High reputation) y consultado: `auto_detect_solc` existe (boolean, default `true`, se ignora si `solc` está fijado) y `evm_version` existe (ejemplos `paris`/`cancun`/`prague`; default actual `osaka`, por eso pinear es la regla). Confirma la mecánica de R2/GATES. |
| S7 BscScan USDT/USDC 18 dec. | **listed — NO verificado** | Query 2 a Context7 `/websites/bnbchain` sobre decimales BSC devolvió solo entradas de opBNB (mirror 18) y FAQ genérica: **no confirma** decimales de USDT/USDC en BSC. Coincide con el reporte previo y con LESSONS L2 del record. La parte operativa de R7 ("verificar `decimals()` on-chain, nunca asumir") no depende del 18; la afirmación fáctica "18 (no 6)" sigue apoyada solo en BscScan listed. Marcada, no maquillada. |
| S4 Soldeer, S5 Podman, S6 EIP-712/Safe, S9 Safe/cast, S10 POSIX | **listed — no verificados en esta sesión** | Sin fetch en esta revisión; quedan como `listed` en `references.md`. |
| S8 repo (`IMPL_SALT`) | **sin locator verificable** | `grep -rn IMPL_SALT` en el repo solo encuentra los propios archivos claimed (`logs-btk/selfcheck2.log`): no hay commit/PR/ruta que respalde el "incidente". Anotado en la fila S8 del record (§5). R10 es mecánicamente razonable (mismo salt CREATE2 = misma dirección), pero su fuente citada no es trazable. |

- DeepWiki `bnb-chain.github.io` (429 en el worker previo): no reintentado, según contrato.
- Estructura vs molde: secciones GOAL/SOURCES/RULES/COUNTEREXAMPLES/GATES/
  LESSONS/RECEIPT presentes (`logs-btk/selfcheck.log`); R1–R11 trazan cada una
  a ≥1 fuente S#; el host legacy `bsc-dataseed.binance.org` aparece solo como
  legacy rechazado (LESSONS L1, spec y proposal), nunca como canónico en una RULE.
- Tensión con el molde, declarada: `_template.md` dice "Nada `listed` sostiene
  RULE", pero el record marca S4–S10 como load-bearing mientras `references.md`
  los lista como `listed`. El record sigue en `draft` con RECEIPT N/A, así que
  no se promueve nada; queda como follow-up fetch-verificar S4–S7/S9/S10 antes
  de salir de draft.

## 3. tasks.md: qué marqué y por qué

- **1.1 [x]** — El record existe con SOURCES pineadas y el grep confirma que
  ninguna RULE cita el host legacy como canónico (`logs-btk/selfcheck.log`).
- **1.2 [x]** — GATES declarados en el record (local: `forge build`/`forge test`
  pineados + grep checksum/secretos; CI: "lo local + …soldeer.lock… v=1 solo en
  fork"). Subset local⊂CI verificado textualmente ("CI: lo local +"). No se
  ejecutó ningún gate: no hay proyecto Foundry (eso es 2.1).
- **1.3 [x]** — RULES de firma declaradas (R5/R9 EIP-712/`{Tx}`/`v=1` solo fork,
  R11 firma local) y decimales (R7 verificar `decimals()`) presentes en el record.
  Salvedad: el valor 18 de S7 sigue listed (§2).
- **2.1 [ ] (sin marcar, con nota)** — Dogfood **no** existe: no hay
  `_dogfood/solidity-bsc/` (hay dart, docs-diagrams, elixir, php, rust,
  typescript; `logs-btk/validator-discovery.log`) y el RECEIPT del record sigue
  N/A. Nota agregada en tasks.md.
- **2.2 [x]** — Validación corrida y verde (§4). Corregí el texto del item:
  la forma literal del backlog, `openspec validate --change …`, no existe en el
  CLI (`error: unknown option '--change'`, exit 1,
  `logs-btk/openspec-validate-literal-change-flag.log`); la forma real usada es
  posicional con `--type change`.

## 4. Índice / version-bump: decisión con evidencia

**Índice: SÍ, una fila.** Precedente directo y claro en commits ya mergeados
(`logs-btk/precedent-show.log`): `d5dce52a` (architecture-patterns) y
`12ff4907` (ci-workflows) agregaron cada record `platform/*` tocando **una fila**
de `shared/references/conventions/README.md` en el mismo commit; `923d6efe`
(#77) igual para markdown+mermaid. Contra-precedente menor:
`platform/observability/` existe sin fila en el índice (inconsistencia previa,
no la seguí). Agregué únicamente:
`| platform/solidity-bsc | platform | draft | forge build + forge test (solc/evm_version pineados) |`
siguiendo el formato exacto de la tabla Records.

Nota sobre el precedente PR #195 citado en el contrato: en `main` actual **no**
existen STC/SOR ni practices 42-43 en `engineering-standards/index.md` (grep sin
hits; la tabla llega a 41 Pandoc-export y el título dice "(36 practices)",
drift preexistente, fuera de scope). Mi registro se apoya en el precedente
comprobable de `conventions/README.md`, no en PR #195.

**Version-bump/manifests: NO.** Los commits precedente de records platform
tocaron solo el record + su fila de índice, sin bumps de marketplace/plugin
(`git show --stat` en `logs-btk/precedent-show.log`). Este change es aditivo en
`shared/references/…` + OpenSpec; nada en la evidencia del repo muestra que
dispare bump. No toqué `.claude-plugin/marketplace.json` ni ningún `plugin.json`.

**MUI/Next.js: intacto.** Snapshot sha256 de los 8 archivos MUI antes y después
de editar (`mui-before.sha256` / `mui-after.sha256`): `diff` exit 0
(`mui-compare.log`). Siguen untracked en el status final. Solo lecturas sobre
ese change (tasks/proposal) para estudiar estructura; el precedente MUI no
aplica al índice porque su record (`shared/conventions-mui-nextjs/`) ni siquiera
está cerrado (task 1.2 sin marcar en su propio tasks.md).

## 5. Defectos encontrados y corregidos (solo archivos claimed)

1. **Addresses de 38 hex en COUNTEREXAMPLES (R1) y en el ejemplo R8**: no son
   addresses Ethereum válidas (40 hex/20 bytes) y el "checksum válido" no lo era.
   Corregido con el vector oficial EIP-55 fetcheado de la fuente:
   válido `0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed`, mal-checksumed = mismo
   address con una letra volteada (determinísticamente inválido: el patrón
   EIP-55 válido es único), alternativa lowercase consistente. Verificado por
   script: los 3 addresses distintos miden 40 hex y no queda rastro del viejo
   (`logs-btk/address-fix-check.log`).
2. **S8 sin locator**: agregada la nota "(sin locator verificable en este repo
   al 2026-12-12)" en la fila S8 del record.
3. **references.md**: S2 y S3 promovidos a `verified` con método y fecha
   (fetch directo / Context7 `/foundry-rs/book`); el resto sigue `listed`.
4. **Índice**: fila `platform/solidity-bsc` en `conventions/README.md` (§4).
5. **tasks.md**: checkboxes según §3 + corrección del comando de 2.2.

No creé `.openspec.yaml` para el change: validate pasa sin él (baseline y final),
a diferencia de MUI/#77 que sí lo traen; agregarlo sería churn sin necesidad.

## 6. Validación corrida (sí existe validador) y no-commit

- Descubrimiento (`logs-btk/validator-discovery.log`): no hay script openspec en
  `package.json` (solo vite) ni en `Makefile`; el validador propio del repo es el
  CLI `openspec` (`~/.local/bin/openspec`), y `openspec validate --help` muestra
  la forma posicional `[item-name]` con `--type change`.
- Baseline (antes de editar), tras editar y final — siempre:
  ```
  $ openspec validate add-conventions-solidity-bsc --type change --no-interactive
  Rules for 'specs' must be an array of strings, ignoring this artifact's rules. … (x2)
  Change 'add-conventions-solidity-bsc' is valid   (exit 0)
  ```
  (`openspec-validate-baseline.log`, `openspec-validate-after-edits.log`,
  `openspec-validate-final.log`.) Los warnings de `rules.specs` aparecen igual
  en baseline y final: son de configuración previa, no introducidos por este
  change; el veredicto es `is valid`.
- Auto-verificación estructurada complementaria: secciones del molde, trazado
  RULE→S#, grep del host legacy, largo de addresses (logs en §2/§5).
- **Sin commit ni push**: `git log main..HEAD` vacío (la rama está en `3e110244`,
  mismo commit que main); el trabajo queda en el working tree de la rama nueva
  para revisión/integración del controller.

## 7. Incertidumbre residual

- S4 (Soldeer), S5 (Podman `--userns=keep-id`/volumen `.svm`), S6/S9 (EIP-712/Safe
  `{Tx}`/`v=1`/`cast wallet sign`), S10 (POSIX): citados pero **no fetcheados**
  en esta sesión; `listed`.
- Decimales BSC USDT/USDC = 18: solo BscScan listed; Context7 BNB no lo confirma
  directamente (§2). La regla operativa (verificar `decimals()` on-chain) cubre
  el riesgo práctico.
- S8 (incidente `IMPL_SALT`): sin locator en este repo; si el controller conoce
  el repo/incidente de origen, debería pincharse ahí.
- GATES declarados pero **no ejecutados**: requieren el dogfood 2.1 (proyecto
  Foundry + ethers v6) con receipt; el record permanece `draft` hasta entonces.
- Detalle menor no tocado: el default actual de `evm_version` en Foundry según
  Context7 es `osaka` (hardforks siguen a `main`); el COUNTEREXAMPLE usa `paris`
  como ilustración pineada, válido como valor, pero el pin exacto se fija en
  dogfood según los contratos (ya advertido por el worker previo).
- `engineering-standards/index.md` dice "(36 practices)" pero lista 41 y no
  contiene STC/SOR 42-43: drift preexistente fuera de scope, solo reportado.
