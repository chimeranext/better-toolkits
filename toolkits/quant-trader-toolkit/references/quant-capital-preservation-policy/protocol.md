# quant-capital-preservation-policy — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Family: risk-policy
- User goal: Sets capital-preservation limits and a drawdown circuit-breaker so a founder protects the money they trade with before chasing returns.
- Boundary: not financial advice; backtest/paper first; human approval.

## Fill sources

- tradermonty/claude-trading-skills skills `pre-trade-discipline-gate`, `drawdown-circuit-breaker` (local clone `/tmp/opencode/quant-research/trader`)

## Guardrails

- Agents never hold mainnet exchange keys unguarded; testnet/paper first.
- Model fees, slippage, funding, and latency before any live-arb claim.
- A backtest is not evidence of profit; state data window and costs.
