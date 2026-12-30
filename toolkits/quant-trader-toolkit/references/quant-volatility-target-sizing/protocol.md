# quant-volatility-target-sizing — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Family: risk-policy
- User goal: Sizes each position from a volatility target so a freelancer risks a deliberate, bounded amount per trade.
- Boundary: not financial advice; backtest/paper first; human approval.

## Fill sources

- tradermonty/claude-trading-skills `skills/volatility-target-sizer`

## Guardrails

- Agents never hold mainnet exchange keys unguarded; testnet/paper first.
- Model fees, slippage, funding, and latency before any live-arb claim.
- A backtest is not evidence of profit; state data window and costs.
