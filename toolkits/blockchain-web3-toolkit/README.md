# blockchain-web3-toolkit

Status: **stub scaffold** — structure only. Every skill is a slim shim whose
protocol (`skills/<name>/references/protocol.md`) is a pending stub: fill the
protocol from its listed sources before treating it as a procedure. No MCP
server code ships in this scaffold.

Per-chain skills for docs/MCP lookup, chain data reads, audits/forensics,
faucet/funding, testnet deploy/broadcast and simulation, and toolchain
pins — testnet first; the agent never holds the user's private key; the
human signs.

## How to fill a stub

1. Probe and verify the stub's sources with the real tool (docs URL, MCP
   endpoint/package, faucet/testnet): mark every endpoint/package NOT
   VERIFIED until probed, and never invent a new endpoint for a
   "verify when filling" line — use the contract text verbatim until the
   real source is confirmed.
2. Fill `skills/<name>/references/protocol.md`: replace the "to fill" scope and
   fill-sources with the verified procedure, keeping the guardrails
   (testnet first; human signs; no private keys in agents).
3. Tighten `skills/<name>/SKILL.md` triggers to the filled protocol if
   needed, then validate:
   `python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/blockchain-web3-toolkit/skills`.

## Generated skills by chain

### Ethereum (`ethereum`) — 8 skills

- `web3-tools-ethereum-derive-docs`
- `web3-tools-ethereum-query-data`
- `web3-tools-ethereum-verify-audit`
- `web3-tools-ethereum-simulate-testnet`
- `web3-tools-ethereum-deploy-testnet`
- `web3-tools-ethereum-pin-toolchain`
- `web3-tools-ethereum-derive-erc8004-identity`
- `web3-tools-ethereum-verify-safe-create2-forensics`

### Solana (`solana`) — 9 skills

- `web3-tools-solana-derive-docs`
- `web3-tools-solana-query-data`
- `web3-tools-solana-verify-audit`
- `web3-tools-solana-simulate-testnet`
- `web3-tools-solana-deploy-testnet`
- `web3-tools-solana-pin-toolchain`
- `web3-tools-solana-pin-anchor-pinocchio`
- `web3-tools-solana-simulate-surfpool-litesvm`
- `web3-tools-solana-query-token2022`

### Base (`base`) — 6 skills

- `web3-tools-base-derive-docs`
- `web3-tools-base-query-data`
- `web3-tools-base-verify-audit`
- `web3-tools-base-simulate-testnet`
- `web3-tools-base-deploy-testnet`
- `web3-tools-base-pin-toolchain`

### BNB Chain (`bnb-chain`) — 7 skills

- `web3-tools-bnb-chain-derive-docs`
- `web3-tools-bnb-chain-query-data`
- `web3-tools-bnb-chain-verify-audit`
- `web3-tools-bnb-chain-simulate-testnet`
- `web3-tools-bnb-chain-deploy-testnet`
- `web3-tools-bnb-chain-pin-toolchain`
- `web3-tools-bnb-chain-verify-signing-policy`

### Polygon (`polygon`) — 6 skills

- `web3-tools-polygon-derive-docs`
- `web3-tools-polygon-query-data`
- `web3-tools-polygon-verify-audit`
- `web3-tools-polygon-simulate-testnet`
- `web3-tools-polygon-deploy-testnet`
- `web3-tools-polygon-pin-toolchain`

### Polkadot (`polkadot`) — 6 skills

- `web3-tools-polkadot-derive-docs-mcp`
- `web3-tools-polkadot-query-data`
- `web3-tools-polkadot-verify-audit`
- `web3-tools-polkadot-simulate-testnet`
- `web3-tools-polkadot-deploy-testnet`
- `web3-tools-polkadot-pin-toolchain`

### Starknet (`starknet`) — 6 skills

- `web3-tools-starknet-derive-cairo-docs`
- `web3-tools-starknet-query-data`
- `web3-tools-starknet-verify-audit`
- `web3-tools-starknet-simulate-testnet`
- `web3-tools-starknet-deploy-testnet`
- `web3-tools-starknet-pin-scarb-cairo`

### Stellar (`stellar`) — 6 skills

- `web3-tools-stellar-derive-raven-mcp`
- `web3-tools-stellar-query-data`
- `web3-tools-stellar-verify-audit`
- `web3-tools-stellar-simulate-testnet`
- `web3-tools-stellar-deploy-testnet`
- `web3-tools-stellar-pin-toolchain`

### Cosmos (`cosmos`) — 6 skills

- `web3-tools-cosmos-derive-docs`
- `web3-tools-cosmos-query-data`
- `web3-tools-cosmos-verify-audit`
- `web3-tools-cosmos-simulate-testnet`
- `web3-tools-cosmos-deploy-testnet`
- `web3-tools-cosmos-pin-toolchain`

### Bitcoin (`bitcoin`) — 7 skills

- `web3-tools-bitcoin-derive-docs`
- `web3-tools-bitcoin-query-data`
- `web3-tools-bitcoin-verify-audit`
- `web3-tools-bitcoin-simulate-testnet`
- `web3-tools-bitcoin-deploy-testnet`
- `web3-tools-bitcoin-pin-toolchain`
- `web3-tools-bitcoin-pin-bitcoin-core`

### Sui (`sui`) — 6 skills

- `web3-tools-sui-derive-docs-mcp`
- `web3-tools-sui-query-data`
- `web3-tools-sui-verify-audit`
- `web3-tools-sui-simulate-testnet`
- `web3-tools-sui-deploy-testnet`
- `web3-tools-sui-pin-toolchain`

### Aptos (`aptos`) — 6 skills

- `web3-tools-aptos-derive-docs`
- `web3-tools-aptos-query-aptos-mcp`
- `web3-tools-aptos-verify-audit`
- `web3-tools-aptos-simulate-testnet`
- `web3-tools-aptos-deploy-testnet`
- `web3-tools-aptos-pin-toolchain`

### Arbitrum (`arbitrum`) — 4 skills

- `web3-tools-arbitrum-derive-docs`
- `web3-tools-arbitrum-query-data`
- `web3-tools-arbitrum-simulate-testnet`
- `web3-tools-arbitrum-pin-toolchain`

### Optimism (`optimism`) — 4 skills

- `web3-tools-optimism-derive-docs`
- `web3-tools-optimism-query-data`
- `web3-tools-optimism-simulate-testnet`
- `web3-tools-optimism-pin-toolchain`

### Avalanche (`avalanche`) — 4 skills

- `web3-tools-avalanche-derive-docs`
- `web3-tools-avalanche-query-data`
- `web3-tools-avalanche-simulate-testnet`
- `web3-tools-avalanche-pin-toolchain`

### Hyperliquid (`hyperliquid`) — 5 skills

- `web3-tools-hyperliquid-derive-docs`
- `web3-tools-hyperliquid-query-hyperliquid-api`
- `web3-tools-hyperliquid-simulate-hyperliquid-testnet`
- `web3-tools-hyperliquid-pin-toolchain`
- `web3-tools-hyperliquid-deploy-perps-testnet-guardrails`

### Monad (`monad`) — 5 skills

- `web3-tools-monad-derive-docs`
- `web3-tools-monad-query-data`
- `web3-tools-monad-simulate-testnet`
- `web3-tools-monad-pin-toolchain`
- `web3-tools-monad-sign-monad-testnet`

### Plasma (`plasma`) — 4 skills

- `web3-tools-plasma-derive-docs`
- `web3-tools-plasma-query-data`
- `web3-tools-plasma-pin-toolchain`
- `web3-tools-plasma-sign-faucet`

### Arc (`arc`) — 3 skills

- `web3-tools-arc-derive-docs`
- `web3-tools-arc-query-data`
- `web3-tools-arc-pin-toolchain`

### Tempo (`tempo`) — 3 skills

- `web3-tools-tempo-derive-docs`
- `web3-tools-tempo-query-data`
- `web3-tools-tempo-pin-toolchain`

### Tron (`tron`) — 3 skills

- `web3-tools-tron-derive-docs`
- `web3-tools-tron-query-data`
- `web3-tools-tron-pin-toolchain`

### TON (`ton`) — 4 skills

- `web3-tools-ton-derive-docs`
- `web3-tools-ton-query-data`
- `web3-tools-ton-pin-toolchain`
- `web3-tools-ton-sign-faucet`

## Canonical servers (verified only)

Only servers the manifest marks verified are listed here; everything else
stays NOT VERIFIED in its protocol stub until probed with the real tool.

| Chain | Server | Line |
| --- | --- | --- |
| Stellar | Raven | https://raven.stellar.org/mcp (remote stateless) |
| Polkadot | docs-mcp | https://docs-mcp.polkadot.com |
| Sui | Kapa | https://sui.mcp.kapa.ai (docs-search MCP) + Sui Agent Skills |
| Aptos | aptos-mcp (npm) | `npx @aptos-labs/aptos-mcp` (npm, official) |
| Hyperliquid | GitBook docs MCP | https://hyperliquid.gitbook.io/hyperliquid-docs/~gitbook/mcp (docs only); trading via REST/WS API |

EVM provider note: where no official docs MCP is verified (for example
Ethereum, Base, Polygon, Arbitrum), use provider MCPs (Alchemy/Quicknode
and similar) as fallback; Chainstack MCP covers docs/nodes/pricing/faucet,
not chain-state queries.

## Research sources

- coinlaw developer activity page
- chaintx popular EVM chains 2026
- chainstack.com/mcp
- docs.chainstack.com/docs/chainstack-mcp-server and /faucets
- cloud.google.com MCP+Web3 blog — Google Cloud, "Using MCP with Web3" (2025-12-05)
- eips.ethereum.org/EIPS/eip-8004
- electric-capital open-dev-data
- chainspect developer-activity dashboard

## Guardrails

- Never give an agent your private key; prefer the non-custodial model
  (agent crafts, human signs) — Google Cloud, "Using MCP with Web3" (2025-12-05).
- Mark every endpoint/package NOT VERIFIED until probed with the real tool.
- Provider MCP fallback (Alchemy/Quicknode/dRPC/Tenderly) where no official
  MCP is verified; Chainstack MCP covers docs/nodes/pricing/faucet, not
  chain-state queries.
- Testnet first; human signs; no private keys in agents. ERC-8004 is
  Draft — do not hard-depend on it yet.
