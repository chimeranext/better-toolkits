# Evidence — quant-scaffold (quant-trader-toolkit stub scaffold)

Contract: `subordinate-quant-scaffold.md` (worktree root), implemented
exactly as written. No commit, no push. Only claimed files touched:
`toolkits/quant-trader-toolkit/**` and this evidence file
(`openspec/changes/2026-12-14-web3-quant-scaffold/evidence/evidence-quant-scaffold.md`).

## Generation

Deterministic generator (kept outside the repo, per contract):

```
/tmp/opencode/gen-quant-scaffold.py
```

Command:

```
python3 /tmp/opencode/gen-quant-scaffold.py
```

Exit code: 0. First output line:

```
generated 39 skills under /home/kvttvrsis/Documentos/GitHub/chimeranext/better-toolkits/.agents/worktrees/web3-quant-scaffold/toolkits/quant-trader-toolkit
```

followed by the 39 sorted skill names (full list below), `max name len: 39`,
and `unique urls in readme inventory: 37`.

Anatomy mirrors `toolkits/pricing-strategies-toolkit/`:
`.claude-plugin/plugin.json`, `package.json`, `skills/<name>/SKILL.md` slim
shim, `references/<name>/protocol.md`. Top level of the toolkit:
`.claude-plugin/`, `README.md`, `package.json`, `references/`, `skills/`.

## Generated counts

**Total: 39 skills.** Files under the toolkit: 81 (39 SKILL.md +
39 protocol.md + plugin.json + package.json + README.md).

Per-family counts (contract headings):

| Family | Skills |
| --- | --- |
| risk-policy | 3 |
| arbitrage | 3 |
| dca | 2 |
| daytrading | 5 |
| ml-research | 13 |
| data-venues | 5 |
| hyperliquid | 2 |
| validation | 6 |
| **Total** | **39** |

Naming rules checked by the generator and the validator: every folder name
equals its skill `name`, matches `^[a-z][a-z0-9-]*[a-z0-9]$`, no `--`,
max length 39 chars (≤64).

## Verification commands, exit codes, output

### 1. validate-skills.py (contract command)

Command (run from the worktree root):

```
python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/quant-trader-toolkit/skills; echo EXIT:$?
```

Output:

```
OK: 39 skills validated
EXIT:0
```

Exit code: **0**. PyYAML was present (no exit 2).

### 2. Count check (contract: dirs == package skills == SKILL.md == protocol.md == 39)

Command:

```
python3 -c "
import json
from pathlib import Path
root = Path('toolkits/quant-trader-toolkit')
dirs = sorted([p.name for p in (root/'skills').iterdir() if p.is_dir()])
pkg = json.loads((root/'package.json').read_text())
pkg_skills = pkg['skills'][0]['skills']
skill_mds = sorted((root/'skills').rglob('SKILL.md'))
protos = sorted((root/'references').rglob('protocol.md'))
print('skills dirs:', len(dirs))
print('package.json skills:', len(pkg_skills))
print('SKILL.md count:', len(skill_mds))
print('protocol.md count:', len(protos))
print('package matches dirs sorted:', pkg_skills == dirs)
print('max name len:', max(len(d) for d in dirs))
print('names with --:', [d for d in dirs if '--' in d])
missing_guardrail = [p.name for p in protos if 'Agents never hold mainnet exchange keys unguarded' not in p.read_text()]
print('protocols missing guardrail line:', missing_guardrail)
missing_nfa = [p.parent.name for p in protos if 'not financial advice' not in p.read_text() and 'Not financial advice' not in p.read_text()]
print('protocols missing not-financial-advice (any case):', missing_nfa)
"; echo EXIT:$?
```

Exit code: **0**. Output:

```
skills dirs: 39
package.json skills: 39
SKILL.md count: 39
protocol.md count: 39
package matches dirs sorted: True
max name len: 39
names with --: []
protocols missing guardrail line: []
protocols missing not-financial-advice (any case): []
```

So every protocol stub contains the guardrail line ("Agents never hold
mainnet exchange keys unguarded; testnet/paper first") and a
not-financial-advice boundary, per the contract check.

### 3. JSON sanity (plugin.json / package.json parse)

```
python3 -c "import json,pathlib; json.loads(pathlib.Path('toolkits/quant-trader-toolkit/.claude-plugin/plugin.json').read_text()); print('plugin.json OK')"
python3 -c "import json,pathlib; json.loads(pathlib.Path('toolkits/quant-trader-toolkit/package.json').read_text()); print('package.json OK')"
```

Exit code: **0**. Output:

```
plugin.json OK
package.json OK
```

### 4. Extra inventory / mirror check (script outside the repo)

Command:

```
python3 /tmp/opencode/verify-quant-scaffold.py; echo EXIT:$?
```

Exit code: **0**. Output:

```
unique urls in protocols: 37
urls missing from README: []
plugin name/version: quant-trader-toolkit 0.1.0
plugin author: {'name': 'Luis Andres Pena Castillo', 'url': 'https://github.com/lapc506'}
plugin homepage/repo/license: https://github.com/chimeranext/better-toolkits https://github.com/chimeranext/better-toolkits BSL-1.1
plugin keywords: ['quant', 'trading', 'arbitrage', 'dca', 'daytrading', 'backtesting', 'qlib', 'hyperliquid', 'vwap', 'fix-api', 'machine-learning', 'risk-management']
plugin description has 39: True
total files under toolkit: 81
top-level entries: ['.claude-plugin', 'README.md', 'package.json', 'references', 'skills']
EXIT:0
```

The README source inventory therefore contains every URL extracted from
the protocol stubs (37 unique URL strings; the Hyperliquid/Vadim URL
appears in the contract list both with and without a trailing slash, so
both forms are listed). Plugin author/homepage/repository/license mirror
pricing-strategies-toolkit; keywords are exactly the contract list.

### 5. Git status scope check

Commands:

```
git status --porcelain --untracked-files=all | wc -l
git status --porcelain --untracked-files=all -- toolkits/quant-trader-toolkit | wc -l
git status --porcelain --untracked-files=all -- openspec/changes/2026-12-14-web3-quant-scaffold | wc -l
git diff --stat; echo EXIT:$?
```

Output before this evidence file: total untracked lines `327`
(81 under `toolkits/quant-trader-toolkit/`, 7 pre-existing files under
`openspec/changes/2026-12-14-web3-quant-scaffold/` that predate this slice,
the remainder the sibling `toolkits/blockchain-web3-toolkit/` scaffold).
`git diff --stat` printed nothing (no tracked file modified), exit 0.
No commit, no push.

## Full sorted skill name list (39)

```
quant-ai-ml-finance-map
quant-arbitrage-basis-spot-perp
quant-arbitrage-dex-cex
quant-arbitrage-funding-rate
quant-backtest-nautilus-if-touched
quant-bullish-bias-playbook
quant-capital-preservation-policy
quant-data-collection-automation
quant-daytrading-opening-range
quant-daytrading-vwap-execution
quant-dca-policy-design
quant-dca-rebalance-rules
quant-exchange-mapping-veighna-ib
quant-hyperliquid-gasless-strategies
quant-hyperliquid-vwap-breadth
quant-mean-reversion-sniper
quant-ml-bias-variance-diagnostics
quant-ml-catboost-xgboost
quant-ml-euclidean-similarity
quant-ml-gradient-descent-basics
quant-ml-lightgbm-workflow
quant-ml-linear-regression-finance
quant-ml-pytorch-mlp-workflow
quant-ml-qlib-adarnn-workflow
quant-momentum-breakout-screener
quant-moving-average-crossover-backtest
quant-qlib-hft-data
quant-qlib-mlflow-tracking
quant-qlib-portfolio-strategy
quant-qlib-scoreic-validation
quant-rd-agent-loop
quant-regime-adaptation-overfit
quant-solana-amm-cpamm-liquidity
quant-strategy-framework
quant-trade-journal-coach
quant-venue-fix-clearstreet
quant-venue-fix-paxos-crypto
quant-venue-fix-polymarket
quant-volatility-target-sizing
```

## Remaining uncertainty (sources to read when filling)

All 39 protocols are stubs (structure only, no strategy content, no order
execution code, no keys). Every fill source below is carried verbatim in
its protocol stub and stays NOT VERIFIED until read/probed when the stub
is filled. No source URL was probed in this scaffold slice (the contract
verification section does not include probing), no 404 was observed, and
no replacement URL was invented. At fill time, any URL that 404s must be
listed in that fill's evidence, not replaced silently.

"To source when filling" entries (no source yet, by contract design):

- `quant-arbitrage-basis-spot-perp`: To source when filling; simulation/fees/slippage must be modelled first
- `quant-arbitrage-dex-cex`: To source when filling; latency and fee model required
- `quant-dca-policy-design`: To source when filling (policy design: asset, cadence, bands)
- `quant-daytrading-opening-range`: To source when filling

Other unverified-at-scaffold items:

- `quant-arbitrage-funding-rate`: "Hyperliquid API docs" is named in the
  contract list without a single URL; the filler must pin the exact docs.
- `quant-capital-preservation-policy`, `quant-volatility-target-sizing`,
  `quant-dca-rebalance-rules`, `quant-momentum-breakout-screener`,
  `quant-trade-journal-coach`: tradermonty/claude-trading-skills sources
  via the local clone `/tmp/opencode/quant-research/trader`; verify the
  clone and skill names are still present when filling.
- `quant-rd-agent-loop`: `rdagent/scenarios/qlib` path inside
  microsoft/RD-Agent to confirm when filling.
- `quant-hyperliquid-vwap-breadth`: 0xArchive `skills/query` and
  `skills/backtest` paths inside 0xArchiveIO/0xarchive-quant to confirm
  when filling.
- `quant-bullish-bias-playbook`: market-wizard material framed as a
  checklist to validate, never authority (stated in the stub itself).
- `quant-qlib-hft-data`: latency/data-cost caveat carried in the stub.

## Controller review (task review, ACCEPTED)

- Re-ran `validate-skills.py toolkits/quant-trader-toolkit/skills`:
  exit 0, "OK: 39 skills validated".
- Counts re-checked: 39 dirs = 39 SKILL.md = 39 protocol.md = 39
  package.json skills (sorted match). Max name length 39.
- Guardrail check: every protocol stub carries the not-financial-advice /
  paper-first boundary (0 missing).
- Diff scope: only `toolkits/quant-trader-toolkit/**` plus this change's
  evidence; no tracked files modified by the worker.
- Spot-checked `quant-arbitrage-funding-rate` shim and
  `quant-daytrading-vwap-execution` protocol (HyperDash + 0xArchive sources).
- Disposition: accepted. Worker `quant-scaffold` (tab w9:t25, pane w9:p26,
  session ses_d8b7432e7ffeKhxi5Dw6sOra5g) retired after this review.
