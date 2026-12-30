# quant-arbitrage-funding-rate — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Family: arbitrage
- User goal: Models funding-rate arbitrage on perpetuals so a trader can estimate carry before considering any live basis position.
- Boundary: not financial advice; backtest/paper first; human approval.

## Fill sources

- https://vadim.blog/hyperliquid-gasless-trading-strategies/
- Hyperliquid API docs

## Guardrails

- Agents never hold mainnet exchange keys unguarded; testnet/paper first.
- Model fees, slippage, funding, and latency before any live-arb claim.
- A backtest is not evidence of profit; state data window and costs.
