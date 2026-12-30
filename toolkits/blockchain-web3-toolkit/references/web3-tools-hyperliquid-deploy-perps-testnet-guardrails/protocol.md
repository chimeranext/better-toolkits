# web3-tools-hyperliquid-deploy-perps-testnet-guardrails — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Ecosystem: Hyperliquid (`hyperliquid`)
- Verb: deploy
- Boundary: testnet first; human signs; no private keys in agents.

## Fill sources

- Docs: https://hyperliquid.gitbook.io/hyperliquid-docs
- MCP/tooling: GitBook docs MCP https://hyperliquid.gitbook.io/hyperliquid-docs/~gitbook/mcp (docs only); trading via REST/WS API
- Faucet/testnet: YES Hyperliquid testnet (Chainstack)
- Specific: perps via API only; testnet first; never mainnet keys in an agent; human signs.

## Guardrails

- Never give an agent your private key; prefer the non-custodial model
  (agent crafts, human signs) — Google Cloud, "Using MCP with Web3" (2025-12-05).
- Mark every endpoint/package NOT VERIFIED until probed with the real tool.
- Provider MCP fallback (Alchemy/Quicknode/dRPC/Tenderly) where no official
  MCP is verified; Chainstack MCP covers docs/nodes/pricing/faucet, not
  chain-state queries.
