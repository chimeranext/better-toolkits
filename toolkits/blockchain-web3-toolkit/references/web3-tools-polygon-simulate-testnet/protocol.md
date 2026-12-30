# web3-tools-polygon-simulate-testnet — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Ecosystem: Polygon (`polygon`)
- Verb: simulate
- Boundary: testnet first; human signs; no private keys in agents.

## Fill sources

- Docs: https://docs.polygon.tech (verify URL when filling)
- MCP/tooling: No verified official docs MCP; provider MCPs
- Faucet/testnet: YES Amoy (Chainstack)

## Guardrails

- Never give an agent your private key; prefer the non-custodial model
  (agent crafts, human signs) — Google Cloud, "Using MCP with Web3" (2025-12-05).
- Mark every endpoint/package NOT VERIFIED until probed with the real tool.
- Provider MCP fallback (Alchemy/Quicknode/dRPC/Tenderly) where no official
  MCP is verified; Chainstack MCP covers docs/nodes/pricing/faucet, not
  chain-state queries.
