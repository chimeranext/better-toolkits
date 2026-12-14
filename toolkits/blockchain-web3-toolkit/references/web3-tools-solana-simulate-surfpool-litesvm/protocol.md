# web3-tools-solana-simulate-surfpool-litesvm — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Ecosystem: Solana (`solana`)
- Verb: simulate
- Boundary: testnet first; human signs; no private keys in agents.

## Fill sources

- Docs: https://solana.com/docs
- MCP/tooling: No verified official docs MCP; Helius `npx helius-mcp` (official provider); community sendaifun/solana-mcp
- Faucet/testnet: YES devnet (Chainstack)
- Specific: Surfpool/LiteSVM/Mollusk/Trident test stacks.

## Guardrails

- Never give an agent your private key; prefer the non-custodial model
  (agent crafts, human signs) — Google Cloud, "Using MCP with Web3" (2025-12-05).
- Mark every endpoint/package NOT VERIFIED until probed with the real tool.
- Provider MCP fallback (Alchemy/Quicknode/dRPC/Tenderly) where no official
  MCP is verified; Chainstack MCP covers docs/nodes/pricing/faucet, not
  chain-state queries.
