# web3-tools-ethereum-derive-erc8004-identity — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Ecosystem: Ethereum (`ethereum`)
- Verb: derive
- Boundary: testnet first; human signs; no private keys in agents.

## Fill sources

- Docs: https://ethereum.org/developers/docs/
- MCP/tooling: No verified official docs MCP; use provider MCPs (Alchemy/Quicknode)
- Faucet/testnet: YES Sepolia (Chainstack faucet)
- Specific: ERC-8004 is Draft (eips.ethereum.org/EIPS/eip-8004); Identity/Reputation/Validation registries; do not hard-depend yet.

## Guardrails

- Never give an agent your private key; prefer the non-custodial model
  (agent crafts, human signs) — Google Cloud, "Using MCP with Web3" (2025-12-05).
- Mark every endpoint/package NOT VERIFIED until probed with the real tool.
- Provider MCP fallback (Alchemy/Quicknode/dRPC/Tenderly) where no official
  MCP is verified; Chainstack MCP covers docs/nodes/pricing/faucet, not
  chain-state queries.
