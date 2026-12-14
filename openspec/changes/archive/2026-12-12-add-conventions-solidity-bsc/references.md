# References — add-conventions-solidity-bsc

Estado: `verified` = fetcheado (Context7 o fetch directo); `listed` = aportado,
verificar en la tarea que lo extrae.

| URL | Para | Estado |
|---|---|---|
| https://docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/ | endpoints JSON-RPC BSC (mainnet chainID 56, `bsc-dataseed.bnbchain.org`) | verified |
| https://docs.bnbchain.org/bnb-smart-chain/developers/wallet-configuration/ | config wallet BSC (RPC, chainID, explorer) | verified |
| https://eips.ethereum.org/EIPS/eip-55 | checksum mixto address | verified (fetch directo, 2026-12-12) |
| https://book.getfoundry.sh/reference/config.html | `foundry.toml` (`auto_detect_solc`, `evm_version`) | verified (Context7 `/foundry-rs/book`, 2026-12-12) |
| https://soldeer.com | Soldeer dependency manager (install, remappings, `soldeer.lock`) | listed |
| https://docs.podman.io/en/latest/markdown/podman-run.1.html | Podman rootless `--userns=keep-id` | listed |
| https://eips.ethereum.org/EIPS/eip-712 | typed data y domain separator | listed |
| https://docs.safe.global/smart-account/signatures | Safe `{Tx}` hash y `v=1` pre-validada | listed |
| https://bscscan.com/token/0x55d398326f99059fF775485246999027B3197955 | BSC bridged USDT (18 decimales) | listed |
| https://bscscan.com/token/0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d | BSC bridged USDC (18 decimales) | verified (dogfood ethers on-chain `decimals()`=18 via BSC RPC, 2026-12-12) |
| https://bscscan.com/address/0x0000000000000000000000000000000000001000 | Safe L2 BSC (contexto) | listed |
| https://book.getfoundry.sh/reference/cast/cast-wallet-sign | `cast wallet sign` (firma local) | listed |
| https://docs.soliditylang.org/en/latest/using-the-compiler.html | `settings.optimizer` (`enabled`/`runs`/`details`/`yulDetails`) y `settings.viaIR` en metadata; cambian el bytecode (R2 extendida) | verified (fetch directo, 2026-12-12) |
| https://book.getfoundry.sh (Foundry Book vía Context7 `/foundry-rs/book`) | fuzz testing (`testFuzz_*`, `vm.assume`/`bound`, `[fuzz] runs`/`seed`) e invariant testing (`invariant_*`, `targetContract`/`targetSelector`, handler) (R12) | verified (Context7, 2026-12-12) |
| https://book.getfoundry.sh (Foundry Book vía Context7 `/foundry-rs/book`) | fork testing: `forge test --fork-url <RPC>` + `--fork-block-number` (R13) | verified (Context7, 2026-12-12) |
| https://github.com/crytic/slither | Slither static analyzer: `slither .` sobre proyecto Foundry, integrable en CI (gate de análisis estático) | verified (fetch directo, 2026-12-12) |
| https://deepwiki.com/argotorg/solidity (secciones 5.1, 5.2, 5.3, 5.4, 6.2, 7.2, 7.4) | índice de internals del repo del compilador a mapear o declarar N/A | listed (MCP oficial DeepWiki `read_wiki_structure`/`ask_wiki_question`, 2026-12-12; fetch web directo 429 el 2026-12-12, contenido no verificado por esa vía) |
