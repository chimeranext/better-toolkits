# quant-trader-toolkit Specification

## Purpose

One toolkit for a founder or freelancer who wants to grow capital with
quantitative methods — arbitrage, dollar-cost averaging, daytrading, and ML
research workflows — as flat `quant-*` skills. Each stub cites its fill
source (cloned repos, Vadim catalog, venue FIX docs) and carries the
safety guardrails: paper first, human approval, no financial advice.

## Requirements

### Requirement: Capital-growth skill families

The toolkit SHALL provide stub skills for the families: risk/policy
(capital preservation, volatility-target sizing, strategy framework),
arbitrage (funding-rate, basis, dex-cex), DCA (policy design, rebalance),
daytrading (VWAP execution, opening range, momentum/breakout, mean-reversion,
moving-average crossover), ML research (Qlib LightGBM/PyTorch/ScoreIC/
portfolio/MLflow, CatBoost vs XGBoost, linear regression, bias-variance,
gradient descent, Euclidean similarity, RD-Agent loop), data and venues
(HuggingFace data collection, VeighNa/IB exchange mapping, ClearStreet FIX,
Paxos FIX, Polymarket FIX), Hyperliquid execution (gasless strategies, VWAP
breadth), and validation (Nautilus if-touched, overfit/regime adaptation,
trade journal).

#### Scenario: Founder entry points exist

- **WHEN** a founder asks how to grow capital by arbitrage, DCA, or daytrading
- **THEN** each path resolves to a `quant-*` stub whose description names
  that use case in plain language.

#### Scenario: Skill validation passes

- **WHEN** `validate-skills.py` runs over the toolkit skills root
- **THEN** it exits 0 (frontmatter minimums hold for every stub).

### Requirement: Sources attributed, safety explicit

Each protocol stub SHALL list its fill sources with URLs or repo paths and
SHALL state: not financial advice; backtest/paper first; a human approves
every live order; the agent never holds mainnet exchange keys unguarded.
Person-based playbooks (e.g. market-wizard material) SHALL be framed as
checklists to validate, never as authority.

#### Scenario: Live-trading boundary is unmissable

- **WHEN** a reader opens any `quant-*` protocol stub
- **THEN** the guardrails section states the paper-first and human-approval
  boundary before any strategy content placeholder.
