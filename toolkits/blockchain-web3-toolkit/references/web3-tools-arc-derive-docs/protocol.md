# web3-tools-arc-derive-docs — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Ecosystem: Arc (`arc`)
- Verb: derive
- Boundary: testnet first; human signs; no private keys in agents.

## Fill sources

- Docs: https://docs.arc.network (verify when filling; Circle L1, gas in USDC)
- MCP/tooling: No verified official MCP yet
- Faucet/testnet: Verify when filling

## Guardrails

- Never give an agent your private key; prefer the non-custodial model
  (agent crafts, human signs) — Google Cloud, "Using MCP with Web3" (2025-12-05).
- Mark every endpoint/package NOT VERIFIED until probed with the real tool.
- Provider MCP fallback (Alchemy/Quicknode/dRPC/Tenderly) where no official
  MCP is verified; Chainstack MCP covers docs/nodes/pricing/faucet, not
  chain-state queries.
