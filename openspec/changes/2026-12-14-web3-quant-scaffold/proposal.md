# Proposal — blockchain-web3-toolkit + quant-trader-toolkit scaffolds

**Change:** `2026-12-14-web3-quant-scaffold`
**Domains:** `toolkit:blockchain-web3`, `toolkit:quant-trader`
**Status:** Proposed

## What

Scaffold two new toolkits as navigable stub structures (filenames + minimal
frontmatter + protocol stubs), ready to fill slice by slice:

- `toolkits/blockchain-web3-toolkit/` — flat skills named
  `web3-tools-<chain>-<verb>-<slug>` covering every researched blockchain
  ecosystem (Ethereum, Solana, Base, BNB Chain, Arbitrum, Optimism, Polygon,
  Avalanche, Hyperliquid, Monad, Plasma, Arc, Tempo, TRON, TON, Sui, Aptos,
  Polkadot, Starknet, Stellar, Cosmos, Bitcoin) across the verb matrix
  derive / query / verify / sign / deploy / simulate / pin.
- `toolkits/quant-trader-toolkit/` — flat skills `quant-<slug>` for the
  founder/freelancer capital use cases: arbitrage, dollar-cost averaging,
  daytrading, ML research workflows (Qlib / RD-Agent), venue FIX APIs, and
  backtest validation.

Each skill is a slim shim (`skills/<name>/SKILL.md`, SSS pattern) plus a
protocol stub (`skills/<name>/references/protocol.md`, moved inside the
skill folder by HITL decision) that lists the fill sources.
Each toolkit ships `.claude-plugin/plugin.json`, `package.json`, and a README
matrix. The controller registers both plugins in the root marketplace and the
web catalog after the workers finish.

## Why

- The 2026 developer-activity and MCP/docs inventory is done (Electric
  Capital via CoinLaw, Chainspect, ChainTx EVM table, official docs/MCP
  probes per ecosystem, provider MCP layer, Chainstack faucets, ERC-8004
  Draft status, Google MCP+Web3 security model). The structure must exist
  before protocols are filled, so every ecosystem has a committed home.
- Quant sources are cloned and inventoried
  (`tradermonty/claude-trading-skills` with 82 skills, `microsoft/qlib`,
  `microsoft/RD-Agent`, `0xArchiveIO/0xarchive-quant`) plus the Vadim blog
  catalog, ClearStreet/Paxos/Polymarket FIX docs, and HyperDash/0xArchive
  VWAP references. A founder or freelancer uses this toolkit to try to grow
  capital (arbitrage, DCA, daytrading) with guardrails, not advice.

## Non-goals

- No protocol content fill beyond stubs; no MCP server code in this change.
- No trading execution, no mainnet keys, no financial advice. Web3 skills
  are testnet-first; quant skills are paper-first with human approval.
- No changes to existing toolkits.

## Stacking

This branch is based on `fix/canonical-dev-branch-name` (PR #213). Its PR
base is that branch until #213 merges into `dev`; then retarget to `dev`.
