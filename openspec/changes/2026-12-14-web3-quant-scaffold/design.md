# Design — web3 + quant scaffolds

## Naming

- Web3 skills: `web3-tools-<chain>-<verb>-<slug>`, max 64 chars, no `--`,
  name mirrors the parent folder (Agent Skills spec, enforced by
  `validate-skills.py`). Verbs: `derive`, `query`, `verify`, `sign`,
  `deploy`, `simulate`, `pin`.
- Quant skills: `quant-<slug>` with family prefixes (`quant-arbitrage-*`,
  `quant-dca-*`, `quant-daytrading-*`, `quant-ml-*`, `quant-backtest-*`,
  `quant-venue-*`, `quant-hyperliquid-*`).

## Anatomy (per toolkit, SSS)

- `skills/<name>/SKILL.md` — frontmatter shim (`name`, `version`,
  `description` with trigger phrases) + status line pointing to the protocol.
- `references/<name>/protocol.md` — stub protocol at the toolkit root,
  relocated there FIRST; each `SKILL.md` shim body is created after,
  pointing here: scope placeholder, fill sources (URLs/repos), guardrails.
  No SSS gate enforces this sequence today. Content fills in later changes.
- `.claude-plugin/plugin.json` + `package.json` (`version` mirrored,
  `skills` array listing every skill name, sorted).
- `README.md` — matrix of chains/verbs or families, source inventory,
  status note.

## Guardrails baked into every stub

- Web3: testnet first; agent never receives the user's private key; the
  human signs; deploy/broadcast skills state the testnet-only boundary.
- Quant: not financial advice; paper/backtest first; human approval before
  any live order; position limits and drawdown stops named in scope.

## SSS gate

- `.github/scripts/check-sss-shims.py` enforces placement
  (`references/<name>/protocol.md` at the toolkit root), a resolvable
  protocol link, and the canonical shim body (title + one pointer
  paragraph). Legacy violations sit in a shrink-only baseline
  (`.github/scripts/sss-shims-baseline.txt`, 229 entries at introduction);
  new skills carry zero baseline entries. The relocate-first sequence
  stays a process rule; the gate verifies the resulting tree state.

## Registration (controller, after workers)

- Root `.claude-plugin/marketplace.json`: one entry per plugin (version
  mirrors `plugin.json`).
- `apps/web/src/data/toolkits.json`: one catalog entry per plugin.
- Verify: `validate-skills.py` on both skill roots, skills-catalog check,
  marketplace sync check.
