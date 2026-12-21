# quant-trade-journal-coach — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Family: validation
- User goal: Keeps a trade journal with post-mortems so a trader learns from recorded decisions instead of memory.
- Boundary: not financial advice; backtest/paper first; human approval.

## Fill sources

- tradermonty/claude-trading-skills `skills/trade-performance-coach`
- tradermonty/claude-trading-skills `skills/signal-postmortem`
- tradermonty/claude-trading-skills `skills/trader-memory-core`

## Guardrails

- Agents never hold mainnet exchange keys unguarded; testnet/paper first.
- Model fees, slippage, funding, and latency before any live-arb claim.
- A backtest is not evidence of profit; state data window and costs.
