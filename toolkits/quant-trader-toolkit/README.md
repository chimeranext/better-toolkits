# quant-trader-toolkit

Stub scaffold for growing capital quantitatively: arbitrage, dollar-cost
averaging (DCA), daytrading, and ML research — 39 flat `quant-*` skills.

> **Safety note — not financial advice.** This toolkit is a stub scaffold,
> not financial advice and not an order-execution system. Paper/backtest
> first; a human approves every live order. Agents never hold mainnet
> exchange keys unguarded. Model fees, slippage, funding, and latency
> before any live-arbitrage claim. A backtest is not evidence of profit;
> state the data window and costs.

## Who it is for

A founder or freelancer who wants to grow capital quantitatively — by
arbitrage, dollar-cost averaging (DCA), or daytrading, backed by ML
research workflows (Qlib, RD-Agent) — with explicit guardrails. Each skill
is currently a stub: structure, triggers, fill sources, and safety
boundaries only. Fill a protocol from its listed sources before treating
it as a procedure.

## Skill families (39 stubs, filesystem flat)

### Per-family skill table

### Risk/policy (`risk-policy`) — 3

| Skill | What it will do |
|---|---|
| `quant-capital-preservation-policy` | Sets capital-preservation limits and a drawdown circuit-breaker so a founder protects the money they trade with before chasing returns. |
| `quant-volatility-target-sizing` | Sizes each position from a volatility target so a freelancer risks a deliberate, bounded amount per trade. |
| `quant-strategy-framework` | Frames a quant strategy from hypothesis to validation so building one starts from a testable design, not a hunch. |

### Arbitrage (`arbitrage`) — 3

| Skill | What it will do |
|---|---|
| `quant-arbitrage-funding-rate` | Models funding-rate arbitrage on perpetuals so a trader can estimate carry before considering any live basis position. |
| `quant-arbitrage-basis-spot-perp` | Models the spot-perpetual basis trade with simulation, fees, and slippage before claiming a cash-and-carry edge. |
| `quant-arbitrage-dex-cex` | Models cross-exchange DEX-CEX arbitrage with an explicit latency and fee model before testing execution assumptions. |

### DCA (`dca`) — 2

| Skill | What it will do |
|---|---|
| `quant-dca-policy-design` | Designs a dollar-cost averaging policy covering asset, cadence, and bands for a founder investing recurrently. |
| `quant-dca-rebalance-rules` | Defines rebalance rules for a DCA plan so adjustments follow a written policy instead of impulse. |

### Daytrading (`daytrading`) — 5

| Skill | What it will do |
|---|---|
| `quant-daytrading-vwap-execution` | Plans daytrading execution around VWAP so entries and exits are judged against the session volume-weighted level. |
| `quant-daytrading-opening-range` | Plans an opening-range breakout for the first trading hour with a pre-defined range, invalidation, and risk. |
| `quant-momentum-breakout-screener` | Screens for momentum and breakout candidates so a daytrader starts from a watchlist, not a chart hunt. |
| `quant-mean-reversion-sniper` | Frames precise mean-reversion entries so a trader waits for the sniper-level setup instead of chasing moves. |
| `quant-moving-average-crossover-backtest` | Backtests a moving-average crossover rule with stated costs and data window before treating the signal as evidence. |

### ML research (`ml-research`) — 13

| Skill | What it will do |
|---|---|
| `quant-ml-lightgbm-workflow` | Runs a Qlib LightGBM workflow so a founder can research a quant ML signal end to end on historical data. |
| `quant-ml-pytorch-mlp-workflow` | Runs a Qlib PyTorch MLP workflow to compare a neural model against simpler baselines on the same data. |
| `quant-ml-qlib-adarnn-workflow` | Runs a Qlib Adarnn workflow to research an adaptive model variant within the same Qlib pipeline discipline. |
| `quant-ml-catboost-xgboost` | Compares CatBoost and XGBoost for a quant task so model choice follows evidence, not fashion. |
| `quant-ml-linear-regression-finance` | Applies linear regression to a finance problem with explicit assumptions, diagnostics, and limits. |
| `quant-ml-gradient-descent-basics` | Explains gradient descent basics so a trader building ML models understands how the parameters actually move. |
| `quant-ml-bias-variance-diagnostics` | Diagnoses the bias-variance tradeoff so overfitting is detected and measured instead of discovered after losses. |
| `quant-ml-euclidean-similarity` | Uses Euclidean similarity to compare assets or patterns so grouping choices are measured, not eyeballed. |
| `quant-rd-agent-loop` | Runs an RD-Agent hypothesis loop to automate quant research iterations with a human reviewing the hypotheses. |
| `quant-qlib-scoreic-validation` | Validates a Qlib signal with ScoreIC so a promising backtest still has to pass an out-of-sample check. |
| `quant-qlib-portfolio-strategy` | Builds a portfolio strategy in Qlib from validated signals with stated costs and constraints. |
| `quant-qlib-mlflow-tracking` | Tracks Qlib experiments in MLflow so every quant run is reproducible and comparable. |
| `quant-qlib-hft-data` | Assesses Qlib high-frequency data with its latency and data-cost caveats before building any HFT research. |

### Data and venues (`data-venues`) — 5

| Skill | What it will do |
|---|---|
| `quant-data-collection-automation` | Automates financial data collection, including HuggingFace datasets, so research starts from a maintained pipeline. |
| `quant-exchange-mapping-veighna-ib` | Maps exchanges correctly between VeighNa and Interactive Brokers so orders reference the intended venue and contract. |
| `quant-venue-fix-clearstreet` | Maps ClearStreet FIX order strategies so a trader understands the venue protocol before any integration work. |
| `quant-venue-fix-paxos-crypto` | Maps the Paxos FIX crypto-brokerage protocol so venue integration is designed from the reference, not guessed. |
| `quant-venue-fix-polymarket` | Maps the Polymarket FIX API for institutional prediction-market access so protocol assumptions are explicit. |

### Hyperliquid (`hyperliquid`) — 2

| Skill | What it will do |
|---|---|
| `quant-hyperliquid-gasless-strategies` | Explains Hyperliquid gasless trading strategies so a trader can research execution without assuming Ethereum gas costs. |
| `quant-hyperliquid-vwap-breadth` | Uses Hyperliquid VWAP breadth via 0xArchive to judge market participation before sizing a VWAP-based idea. |

### Validation (`validation`) — 6

| Skill | What it will do |
|---|---|
| `quant-backtest-nautilus-if-touched` | Validates if-touched orders in NautilusTrader so backtest fills do not invent executions the market never offered. |
| `quant-regime-adaptation-overfit` | Checks regime adaptation and overfitting so a strategy adapted to one regime is not trusted in another. |
| `quant-trade-journal-coach` | Keeps a trade journal with post-mortems so a trader learns from recorded decisions instead of memory. |
| `quant-bullish-bias-playbook` | Turns a market-wizard bullish-bias playbook into a checklist to validate, never into authority to copy. |
| `quant-solana-amm-cpamm-liquidity` | Compares AMM and CPAMM liquidity designs on Solana so liquidity assumptions are explicit before deployment research. |
| `quant-ai-ml-finance-map` | Maps what to learn in AI/ML for finance so a founder sequences study toward tradable, testable skills. |

## Source inventory

Every fill source URL or repo/path named in the contract skill list,
collected from the protocol stubs. URLs are listed sorted and de-duplicated;
a filler must still read each source when filling its stub and must not
invent a replacement for a dead link.

### URLs

- https://0xarchive.io/resources/product-updates/hyperliquid-vwap-breadth-endpoint
- https://docs.0xarchive.io/skill
- https://docs.clearstreet.com/guides/order-strategies/
- https://docs.hyperdash.com/es/orders/vwap
- https://docs.paxos.com/guides/crypto-brokerage/fix/reference
- https://docs.polymarket.us/institutional/fix-api/fix-api-reference-data
- https://github.com/0xArchiveIO/0xarchive-quant
- https://github.com/microsoft/RD-Agent
- https://github.com/microsoft/qlib
- https://tradermonty.github.io/claude-trading-skills/en/playbooks/quant-strategy-framework/
- https://vadim.blog/ai-ml-finance/
- https://vadim.blog/algo-trading-veighna-interactive-brokers/
- https://vadim.blog/amm-vs-cpamm-solana-liquidity-designs
- https://vadim.blog/automate-financial-data-collection-huggingface/
- https://vadim.blog/backtesting-nvidia-moving-average-crossover-veighna/
- https://vadim.blog/bias-variance-tradeoff-ml/
- https://vadim.blog/catboost-vs-xgboost/
- https://vadim.blog/correct-exchange-mapping-ib-veighna
- https://vadim.blog/ddg-da-adapting-ai
- https://vadim.blog/euclidean-distance-trading-algorithms/
- https://vadim.blog/gradient-descent-trading-algorithms/
- https://vadim.blog/hyperliquid-gasless-trading-strategies
- https://vadim.blog/hyperliquid-gasless-trading-strategies/
- https://vadim.blog/linear-regression-finance/
- https://vadim.blog/market-wizard-bullish-bias-playbook
- https://vadim.blog/nautilus-limitiftouched-validation
- https://vadim.blog/nautilus-marketiftouched-validation
- https://vadim.blog/qlib-ai-quant-workflow-adarnn/
- https://vadim.blog/qlib-ai-quant-workflow-lightgbm/
- https://vadim.blog/qlib-ai-quant-workflow-pytorch-mlp/
- https://vadim.blog/qlib-ai-quant-workflow-scoreic
- https://vadim.blog/qlib-hft-ai/
- https://vadim.blog/qlib-mlflow-integration
- https://vadim.blog/qlib-portfolio-strategy
- https://vadim.blog/understanding-gradient-descent-in-linear-regression/
- https://vadim.blog/understanding-linear-regression-in-machine-learning/
- https://vadim.blog/understanding-sniper-algorithm-implementation/

### Repos, local paths, and docs without a single URL above

- tradermonty/claude-trading-skills skills `pre-trade-discipline-gate`, `drawdown-circuit-breaker` (local clone `/tmp/opencode/quant-research/trader`)
- tradermonty/claude-trading-skills `skills/volatility-target-sizer`
- Hyperliquid API docs
- To source when filling; simulation/fees/slippage must be modelled first
- To source when filling; latency and fee model required
- To source when filling (policy design: asset, cadence, bands)
- tradermonty/claude-trading-skills `skills/portfolio-manager` (fill source)
- To source when filling
- tradermonty/claude-trading-skills `skills/stockbee-momentum-burst-screener`
- tradermonty/claude-trading-skills `skills/vcp-screener`
- tradermonty/claude-trading-skills `skills/breakout-breadth-analyzer`
- https://github.com/microsoft/RD-Agent (+ `rdagent/scenarios/qlib`)
- https://github.com/0xArchiveIO/0xarchive-quant (`skills/query`, `skills/backtest`)
- Bias-variance post — cross-link `quant-ml-bias-variance-diagnostics` (https://vadim.blog/bias-variance-tradeoff-ml/)
- tradermonty/claude-trading-skills `skills/trade-performance-coach`
- tradermonty/claude-trading-skills `skills/signal-postmortem`
- tradermonty/claude-trading-skills `skills/trader-memory-core`
- https://vadim.blog/market-wizard-bullish-bias-playbook — frame as checklist to validate, never authority

- Hyperliquid API docs (named in `quant-arbitrage-funding-rate`; no single URL given in the contract list)
- `tradermonty/claude-trading-skills` (local clone `/tmp/opencode/quant-research/trader`) — skills `pre-trade-discipline-gate`, `drawdown-circuit-breaker`, `volatility-target-sizer`, `portfolio-manager`, `stockbee-momentum-burst-screener`, `vcp-screener`, `breakout-breadth-analyzer`, `trade-performance-coach`, `signal-postmortem`, `trader-memory-core`
- `microsoft/qlib` — https://github.com/microsoft/qlib
- `microsoft/RD-Agent` (+ `rdagent/scenarios/qlib`) — https://github.com/microsoft/RD-Agent
- `0xArchiveIO/0xarchive-quant` (`skills/query`, `skills/backtest`) — https://github.com/0xArchiveIO/0xarchive-quant

## How to fill a stub

1. Open `skills/<name>/references/protocol.md` and read every fill source listed
   there. If a URL 404s when probed at fill time, list it in the fill
   evidence — do not invent a replacement.
2. Replace the stub status with a real protocol: scope, workflow steps,
   evidence table (source — claim — limit), worked pattern, anti-patterns.
   Keep the safety boundary verbatim in spirit: not financial advice,
   backtest/paper first, human approves every live order, no unguarded
   mainnet keys, modelled fees/slippage/funding/latency, stated data
   window and costs.
3. Keep `skills/<name>/SKILL.md` a slim shim: frontmatter (`name`,
   `version`, `description` with EN/ES triggers) plus the protocol link.
4. Validate:
   `python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/quant-trader-toolkit/skills`
   must exit 0, and keep the counts equal (skill dirs == `package.json`
   skills == `SKILL.md` files == protocol files).
5. No order-execution code and no keys in this toolkit's stubs.

## Layout

```
toolkits/quant-trader-toolkit/
|-- .claude-plugin/plugin.json        # plugin identity (v0.1.0)
|-- package.json                      # agent-agnostic skills catalog (39 skills, sorted)
|-- README.md                         # this file
|-- skills/<name>/SKILL.md            # 39 slim shims (frontmatter + protocol link)
`-- skills/<name>/references/protocol.md     # 39 protocol stubs (SSOTs)
```
