# blockchain-web3-toolkit Specification

## Purpose

One toolkit covering every researched blockchain ecosystem as flat skills
named `web3-tools-<chain>-<verb>-<slug>`, so each network × verb cell has a
committed, navigable home before its protocol is filled. Each stub points at
its real docs/MCP/faucet sources and carries the testnet-first guardrails.

## Requirements

### Requirement: Complete chain × verb stub matrix

The toolkit SHALL provide a stub skill for every chain in the researched
matrix (Ethereum, Solana, Base, BNB Chain, Arbitrum, Optimism, Polygon,
Avalanche, Hyperliquid, Monad, Plasma, Arc, Tempo, TRON, TON, Sui, Aptos,
Polkadot, Starknet, Stellar, Cosmos, Bitcoin) with the core verbs `derive`
(docs/MCP), `query` (chain data), `simulate` (testnet/simulation), and `pin`
(toolchain), plus `verify`, `sign`, and `deploy` stubs for tier-1 chains and
chain-specific cells (e.g. Stellar Raven derive, Starknet Cairo pin,
Hyperliquid testnet simulate). Skill names SHALL match
`web3-tools-<chain>-<verb>-<slug>`, be ≤64 chars, and contain no `--`.

#### Scenario: Every researched chain has a derive home

- **WHEN** a reader lists `toolkits/blockchain-web3-toolkit/skills/`
- **THEN** each researched chain appears in at least one
  `web3-tools-<chain>-derive-*` skill folder.

#### Scenario: Skill validation passes

- **WHEN** `validate-skills.py` runs over the toolkit skills root
- **THEN** it exits 0 (frontmatter minimums hold for every stub).

### Requirement: Stubs carry sources and guardrails

Each protocol stub SHALL list its fill sources (official docs, MCP endpoint
or package, faucet where one exists) and SHALL state the guardrails:
testnet first, the agent never holds the user's private key, and the human
signs. Ecosystems without a verified official MCP SHALL say so in the stub
instead of inventing an endpoint.

#### Scenario: Unverified MCP is labelled, not invented

- **WHEN** a stub covers a chain with no verified official MCP (e.g. Bitcoin)
- **THEN** its protocol stub names the provider-MCP fallback and marks the
  official endpoint as not yet verified.

### Requirement: Stateless MCP alignment

Named canonical MCP servers (`web3-tools-<chain>`) SHALL correspond only to
verified stateless endpoints or packages (Stellar Raven, Polkadot docs MCP,
Sui docs MCP, Aptos npm MCP, Hyperliquid GitBook docs MCP, provider MCPs for
EVM reads). No server entry is created for an unverified endpoint.

#### Scenario: README maps servers to evidence

- **WHEN** a reader opens the toolkit README
- **THEN** the server table shows each endpoint/package with its source, and
  chains without one point to the provider layer.
