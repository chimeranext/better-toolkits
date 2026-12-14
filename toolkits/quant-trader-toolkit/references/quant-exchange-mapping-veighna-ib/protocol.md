# quant-exchange-mapping-veighna-ib — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Family: data-venues
- User goal: Maps exchanges correctly between VeighNa and Interactive Brokers so orders reference the intended venue and contract.
- Boundary: not financial advice; backtest/paper first; human approval.

## Fill sources

- https://vadim.blog/correct-exchange-mapping-ib-veighna
- https://vadim.blog/algo-trading-veighna-interactive-brokers/

## Guardrails

- Agents never hold mainnet exchange keys unguarded; testnet/paper first.
- Model fees, slippage, funding, and latency before any live-arb claim.
- A backtest is not evidence of profit; state data window and costs.
