# web3-tools-bitcoin-pin-bitcoin-core — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Ecosystem: Bitcoin (`bitcoin`)
- Verb: pin
- Boundary: testnet first; human signs; no private keys in agents.

## Fill sources

- Docs: https://developer.bitcoin.org
- MCP/tooling: No MCP verified; node/RPC tooling only
- Faucet/testnet: No
- Specific: Bitcoin Core/RPC tooling pin.

## Guardrails

- Never give an agent your private key; prefer the non-custodial model
  (agent crafts, human signs) — Google Cloud, "Using MCP with Web3" (2025-12-05).
- Mark every endpoint/package NOT VERIFIED until probed with the real tool.
- Provider MCP fallback (Alchemy/Quicknode/dRPC/Tenderly) where no official
  MCP is verified; Chainstack MCP covers docs/nodes/pricing/faucet, not
  chain-state queries.
