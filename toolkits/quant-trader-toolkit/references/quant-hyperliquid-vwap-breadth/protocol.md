# quant-hyperliquid-vwap-breadth — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Family: hyperliquid
- User goal: Uses Hyperliquid VWAP breadth via 0xArchive to judge market participation before sizing a VWAP-based idea.
- Boundary: not financial advice; backtest/paper first; human approval.

## Fill sources

- https://docs.0xarchive.io/skill
- https://github.com/0xArchiveIO/0xarchive-quant (`skills/query`, `skills/backtest`)

## Guardrails

- Agents never hold mainnet exchange keys unguarded; testnet/paper first.
- Model fees, slippage, funding, and latency before any live-arb claim.
- A backtest is not evidence of profit; state data window and costs.
