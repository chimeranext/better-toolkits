# quant-backtest-nautilus-if-touched — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Family: validation
- User goal: Validates if-touched orders in NautilusTrader so backtest fills do not invent executions the market never offered.
- Boundary: not financial advice; backtest/paper first; human approval.

## Fill sources

- https://vadim.blog/nautilus-marketiftouched-validation
- https://vadim.blog/nautilus-limitiftouched-validation

## Guardrails

- Agents never hold mainnet exchange keys unguarded; testnet/paper first.
- Model fees, slippage, funding, and latency before any live-arb claim.
- A backtest is not evidence of profit; state data window and costs.
