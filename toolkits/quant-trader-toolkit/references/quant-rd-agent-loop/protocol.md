# quant-rd-agent-loop — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before
treating it as a procedure.

## Scope (to fill)

- Family: ml-research
- User goal: Runs an RD-Agent hypothesis loop to automate quant research iterations with a human reviewing the hypotheses.
- Boundary: not financial advice; backtest/paper first; human approval.

## Fill sources

- https://github.com/microsoft/RD-Agent (+ `rdagent/scenarios/qlib`)

## Guardrails

- Agents never hold mainnet exchange keys unguarded; testnet/paper first.
- Model fees, slippage, funding, and latency before any live-arb claim.
- A backtest is not evidence of profit; state data window and costs.
