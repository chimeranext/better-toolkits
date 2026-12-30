# quant-momentum-breakout-screener — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Family: daytrading
- User goal: Screens for momentum and breakout candidates so a daytrader starts from a watchlist, not a chart hunt.
- Boundary: not financial advice; backtest/paper first; human approval.

## Fill sources

- tradermonty/claude-trading-skills `skills/stockbee-momentum-burst-screener`
- tradermonty/claude-trading-skills `skills/vcp-screener`
- tradermonty/claude-trading-skills `skills/breakout-breadth-analyzer`

## Guardrails

- Agents never hold mainnet exchange keys unguarded; testnet/paper first.
- Model fees, slippage, funding, and latency before any live-arb claim.
- A backtest is not evidence of profit; state data window and costs.
