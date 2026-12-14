# web3-tools-ethereum-verify-safe-create2-forensics — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Ecosystem: Ethereum (`ethereum`)
- Verb: verify
- Boundary: testnet first; human signs; no private keys in agents.

## Fill sources

- Docs: https://ethereum.org/developers/docs/
- MCP/tooling: No verified official docs MCP; use provider MCPs (Alchemy/Quicknode)
- Faucet/testnet: YES Sepolia (Chainstack faucet)
- Specific: Safe CREATE2 forensic method; fill from local safe-create2-forensics-validator findings when filling.

## Guardrails

- Never give an agent your private key; prefer the non-custodial model
  (agent crafts, human signs) — Google Cloud, "Using MCP with Web3" (2025-12-05).
- Mark every endpoint/package NOT VERIFIED until probed with the real tool.
- Provider MCP fallback (Alchemy/Quicknode/dRPC/Tenderly) where no official
  MCP is verified; Chainstack MCP covers docs/nodes/pricing/faucet, not
  chain-state queries.
