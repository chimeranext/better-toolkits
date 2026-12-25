# web3-tools-bnb-chain-verify-signing-policy — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Ecosystem: BNB Chain (`bnb-chain`)
- Verb: verify
- Boundary: testnet first; human signs; no private keys in agents.

## Fill sources

- Docs: https://docs.bnbchain.org
- MCP/tooling: BNB Agent Studio MCP read-only + SigningPolicy EIP-712
- Faucet/testnet: YES BNB testnet (Chainstack)
- Specific: BNB Agent Studio SigningPolicy (EIP-712), budget, audit log.

## Guardrails

- Never give an agent your private key; prefer the non-custodial model
  (agent crafts, human signs) — Google Cloud, "Using MCP with Web3" (2025-12-05).
- Mark every endpoint/package NOT VERIFIED until probed with the real tool.
- Provider MCP fallback (Alchemy/Quicknode/dRPC/Tenderly) where no official
  MCP is verified; Chainstack MCP covers docs/nodes/pricing/faucet, not
  chain-state queries.
