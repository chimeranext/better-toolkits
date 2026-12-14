# Evidence — web3-scaffold (blockchain-web3-toolkit stub scaffold)

Contract: `subordinate-web3-scaffold.md` (worktree root), implemented exactly
as written. No commit, no push. Only claimed files touched:
`toolkits/blockchain-web3-toolkit/**` and this evidence file.

## Generation

Deterministic generator (kept outside the repo, per contract):

```
/tmp/opencode/gen-web3-scaffold.py
```

Command:

```
python3 /tmp/opencode/gen-web3-scaffold.py
```

Exit code: 0. First output line:

```
generated 118 skills under /home/kvttvrsis/Documentos/GitHub/chimeranext/better-toolkits/.agents/worktrees/web3-quant-scaffold/toolkits/blockchain-web3-toolkit
```

followed by the 118 sorted skill names (full list below).

Anatomy mirrors `toolkits/pricing-strategies-toolkit/`:
`.claude-plugin/plugin.json`, `package.json`, `skills/<name>/SKILL.md` slim
shim, `references/<name>/protocol.md`. No `templates/` directory. Top level
of the toolkit: `.claude-plugin/`, `README.md`, `package.json`,
`references/`, `skills/`.

## Generated counts

Derivation from the contract manifest (before extras):

- Tier 1 (12 chains × 6 verbs: derive, query, verify-audit,
  simulate-testnet, deploy-testnet, pin-toolchain) = 72
- Tier 2 (5 chains × 4 verbs: derive, query, simulate-testnet,
  pin-toolchain) = 20
- Tier 3 (derive, query, pin-toolchain, + sign-faucet only if the faucet
  line says YES): plasma 4 (YES), ton 4 (YES), arc 3 ("Verify when
  filling" — not YES), tempo 3 ("Verify when filling" — not YES),
  tron 3 ("No") = 17
- Core subtotal = 109

Extras added (9): ethereum derive-erc8004-identity, ethereum
verify-safe-create2-forensics, solana pin-anchor-pinocchio, solana
simulate-surfpool-litesvm, solana query-token2022, bnb-chain
verify-signing-policy, hyperliquid deploy-perps-testnet-guardrails, monad
sign-monad-testnet, bitcoin pin-bitcoin-core. The contract's
`web3-tools-polygon-query-provider-mcp` was skipped per its own instruction
("skip if redundant; do not generate") — verified absent below.

**Total: 118 skills.** Files under the toolkit: 239 (118 SKILL.md +
118 protocol.md + plugin.json + package.json + README.md).

Per-chain counts:

| Chain | Skills |
| --- | --- |
| ethereum | 8 |
| solana | 9 |
| base | 6 |
| bnb-chain | 7 |
| polygon | 6 |
| polkadot | 6 |
| starknet | 6 |
| stellar | 6 |
| cosmos | 6 |
| bitcoin | 7 |
| sui | 6 |
| aptos | 6 |
| arbitrum | 4 |
| optimism | 4 |
| avalanche | 4 |
| hyperliquid | 5 |
| monad | 5 |
| plasma | 4 |
| arc | 3 |
| tempo | 3 |
| tron | 3 |
| ton | 4 |
| **Total** | **118** |

Name rules checked by the generator and the validator: every name matches
`web3-tools-<chain>-<verb>-<slug>`, verbs only from
derive/query/verify/sign/deploy/simulate/pin, no `--`, max length 54 chars
(≤64). Overrides applied: stellar derive→`derive-raven-mcp`, polkadot
derive→`derive-docs-mcp`, sui derive→`derive-docs-mcp`, aptos
query→`query-aptos-mcp`, hyperliquid query→`query-hyperliquid-api`,
hyperliquid simulate→`simulate-hyperliquid-testnet`, starknet
derive→`derive-cairo-docs`, starknet pin→`pin-scarb-cairo`, solana pin
kept as `pin-toolchain`.

## Verification commands, exit codes, output

### 1. validate-skills.py (contract command)

Command (run from the worktree root):

```
python3 toolkits/make-no-mistakes-toolkit/scripts/validate-skills.py toolkits/blockchain-web3-toolkit/skills; echo EXIT:$?
```

Output:

```
OK: 118 skills validated
EXIT:0
```

Exit code: **0**. PyYAML was present (no exit 2).

### 2. Count check (contract: print all four numbers)

Command:

```
python3 -c "
import json
from pathlib import Path
root = Path('toolkits/blockchain-web3-toolkit')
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
chains = ['ethereum','solana','base','bnb-chain','polygon','polkadot','starknet','stellar','cosmos','bitcoin','sui','aptos','arbitrum','optimism','avalanche','hyperliquid','monad','plasma','arc','tempo','tron','ton']
missing = [c for c in chains if not any(n.startswith(f'web3-tools-{c}-derive-') for n in dirs)]
print('chains missing derive skill:', missing)
print('polygon-query-provider-mcp present:', 'web3-tools-polygon-query-provider-mcp' in dirs)
"
```

Exit code: **0**. Output:

```
skills dirs: 118
package.json skills: 118
SKILL.md count: 118
protocol.md count: 118
package matches dirs sorted: True
max name len: 54
names with --: []
chains missing derive skill: []
polygon-query-provider-mcp present: False
```

So: skills dirs == package.json skills array length == SKILL.md count ==
protocol.md count == 118, and every one of the 22 manifest chain slugs
appears in ≥1 derive skill.

### 3. JSON sanity (plugin.json / package.json parse)

```
python3 -c "import json,pathlib; json.loads(pathlib.Path('toolkits/blockchain-web3-toolkit/.claude-plugin/plugin.json').read_text()); print('plugin.json OK')"
python3 -c "import json,pathlib; json.loads(pathlib.Path('toolkits/blockchain-web3-toolkit/package.json').read_text()); print('package.json OK')"
```

Exit code: **0**. Output:

```
plugin.json OK
package.json OK
```

### 4. Git status scope check

```
git status --porcelain --untracked-files=all | wc -l
```

Output before this evidence file: `245` (239 new toolkit files + 6
pre-existing untracked files under
`openspec/changes/2026-12-14-web3-quant-scaffold/` that predate this
slice). No tracked file was modified; nothing outside the claim was
touched. No commit, no push.

## Full sorted skill name list (118)

```
web3-tools-aptos-deploy-testnet
web3-tools-aptos-derive-docs
web3-tools-aptos-pin-toolchain
web3-tools-aptos-query-aptos-mcp
web3-tools-aptos-simulate-testnet
web3-tools-aptos-verify-audit
web3-tools-arbitrum-derive-docs
web3-tools-arbitrum-pin-toolchain
web3-tools-arbitrum-query-data
web3-tools-arbitrum-simulate-testnet
web3-tools-arc-derive-docs
web3-tools-arc-pin-toolchain
web3-tools-arc-query-data
web3-tools-avalanche-derive-docs
web3-tools-avalanche-pin-toolchain
web3-tools-avalanche-query-data
web3-tools-avalanche-simulate-testnet
web3-tools-base-deploy-testnet
web3-tools-base-derive-docs
web3-tools-base-pin-toolchain
web3-tools-base-query-data
web3-tools-base-simulate-testnet
web3-tools-base-verify-audit
web3-tools-bitcoin-deploy-testnet
web3-tools-bitcoin-derive-docs
web3-tools-bitcoin-pin-bitcoin-core
web3-tools-bitcoin-pin-toolchain
web3-tools-bitcoin-query-data
web3-tools-bitcoin-simulate-testnet
web3-tools-bitcoin-verify-audit
web3-tools-bnb-chain-deploy-testnet
web3-tools-bnb-chain-derive-docs
web3-tools-bnb-chain-pin-toolchain
web3-tools-bnb-chain-query-data
web3-tools-bnb-chain-simulate-testnet
web3-tools-bnb-chain-verify-audit
web3-tools-bnb-chain-verify-signing-policy
web3-tools-cosmos-deploy-testnet
web3-tools-cosmos-derive-docs
web3-tools-cosmos-pin-toolchain
web3-tools-cosmos-query-data
web3-tools-cosmos-simulate-testnet
web3-tools-cosmos-verify-audit
web3-tools-ethereum-deploy-testnet
web3-tools-ethereum-derive-docs
web3-tools-ethereum-derive-erc8004-identity
web3-tools-ethereum-pin-toolchain
web3-tools-ethereum-query-data
web3-tools-ethereum-simulate-testnet
web3-tools-ethereum-verify-audit
web3-tools-ethereum-verify-safe-create2-forensics
web3-tools-hyperliquid-deploy-perps-testnet-guardrails
web3-tools-hyperliquid-derive-docs
web3-tools-hyperliquid-pin-toolchain
web3-tools-hyperliquid-query-hyperliquid-api
web3-tools-hyperliquid-simulate-hyperliquid-testnet
web3-tools-monad-derive-docs
web3-tools-monad-pin-toolchain
web3-tools-monad-query-data
web3-tools-monad-sign-monad-testnet
web3-tools-monad-simulate-testnet
web3-tools-optimism-derive-docs
web3-tools-optimism-pin-toolchain
web3-tools-optimism-query-data
web3-tools-optimism-simulate-testnet
web3-tools-plasma-derive-docs
web3-tools-plasma-pin-toolchain
web3-tools-plasma-query-data
web3-tools-plasma-sign-faucet
web3-tools-polkadot-deploy-testnet
web3-tools-polkadot-derive-docs-mcp
web3-tools-polkadot-pin-toolchain
web3-tools-polkadot-query-data
web3-tools-polkadot-simulate-testnet
web3-tools-polkadot-verify-audit
web3-tools-polygon-deploy-testnet
web3-tools-polygon-derive-docs
web3-tools-polygon-pin-toolchain
web3-tools-polygon-query-data
web3-tools-polygon-simulate-testnet
web3-tools-polygon-verify-audit
web3-tools-solana-deploy-testnet
web3-tools-solana-derive-docs
web3-tools-solana-pin-anchor-pinocchio
web3-tools-solana-pin-toolchain
web3-tools-solana-query-data
web3-tools-solana-query-token2022
web3-tools-solana-simulate-surfpool-litesvm
web3-tools-solana-simulate-testnet
web3-tools-solana-verify-audit
web3-tools-starknet-deploy-testnet
web3-tools-starknet-derive-cairo-docs
web3-tools-starknet-pin-scarb-cairo
web3-tools-starknet-query-data
web3-tools-starknet-simulate-testnet
web3-tools-starknet-verify-audit
web3-tools-stellar-deploy-testnet
web3-tools-stellar-derive-raven-mcp
web3-tools-stellar-pin-toolchain
web3-tools-stellar-query-data
web3-tools-stellar-simulate-testnet
web3-tools-stellar-verify-audit
web3-tools-sui-deploy-testnet
web3-tools-sui-derive-docs-mcp
web3-tools-sui-pin-toolchain
web3-tools-sui-query-data
web3-tools-sui-simulate-testnet
web3-tools-sui-verify-audit
web3-tools-tempo-derive-docs
web3-tools-tempo-pin-toolchain
web3-tools-tempo-query-data
web3-tools-ton-derive-docs
web3-tools-ton-pin-toolchain
web3-tools-ton-query-data
web3-tools-ton-sign-faucet
web3-tools-tron-derive-docs
web3-tools-tron-pin-toolchain
web3-tools-tron-query-data
```

## Remaining uncertainty (unverified — carried verbatim in protocol stubs)

Per the contract stopping condition, no endpoint was invented: every
"verify when filling" line is copied verbatim into the protocol stubs and
stays NOT VERIFIED until probed with the real tool when a stub is filled.

Docs URLs marked "verify when filling" (or with no URL at all):

- polygon: `https://docs.polygon.tech (verify URL when filling)`
- arbitrum: `Official dev docs URL to verify when filling (probe hit governance host)`
- optimism: `https://docs.optimism.io (verify when filling)`
- avalanche: `https://docs.avax.network (verify when filling)`
- monad: `https://docs.monad.xyz (verify when filling)`
- plasma: `https://docs.plasma.to (verify when filling)`
- arc: `https://docs.arc.network (verify when filling; Circle L1, gas in USDC)`
- tempo: `Official docs URL to verify when filling (stablecoin chain)`
- tron: `https://developers.tron.network (verify when filling)`
- ton: `https://docs.ton.org (verify when filling)`

MCP lines with no verified official docs MCP (provider/community fallback
only, except the five verified servers in the README canonical table:
stellar Raven, polkadot docs-mcp, sui kapa, aptos npm, hyperliquid GitBook
docs MCP):

- ethereum: `No verified official docs MCP; use provider MCPs (Alchemy/Quicknode)`
- solana: `No verified official docs MCP; Helius npx helius-mcp (official provider); community sendaifun/solana-mcp`
- base: `base/base-mcp-legacy is ARCHIVED (2026-05-13); successor not yet verified; use provider MCPs`
- polygon, arbitrum, avalanche: `No verified official docs MCP; provider MCPs`
- starknet: `Kasar Labs @kasarlabs/*-mcp packages (verify each package when filling)`
- cosmos: `No verified official MCP (Azure Cosmos DB MCP is a different product); SDK tooling only`
- bitcoin: `No MCP verified; node/RPC tooling only`
- optimism: `No verified official docs MCP; OP Stack provider MCPs`
- monad, plasma, arc, tempo, tron, ton: `No verified official MCP yet`

Faucet/testnet lines not verified (no sign skill generated for T3 chains
whose line does not literally say YES):

- polkadot: `No Chainstack faucet verified`
- starknet, stellar, sui, aptos: `No verified faucet line yet`
- cosmos: `No`; bitcoin: `No`; tron: `No`
- arbitrum: `No Sepolia is Ethereum-side; verify when filling`
- optimism, avalanche, arc, tempo: `Verify when filling` (hence no T3
  sign skill for arc/tempo)

Other stub-pending items: all 118 protocols are stubs (structure only);
the Safe CREATE2 extra awaits local `safe-create2-forensics-validator`
findings, the Solana Anchor/Pinocchio extra awaits the solana-dev skill,
and ERC-8004 remains Draft — do not hard-depend on it yet.

## Controller review (task review, ACCEPTED)

- Re-ran `validate-skills.py toolkits/blockchain-web3-toolkit/skills`:
  exit 0, "OK: 118 skills validated".
- Counts re-checked: 118 dirs = 118 SKILL.md = 118 protocol.md = 118
  package.json skills (sorted match). Max name length 54, no `--`.
- Diff scope: only `toolkits/blockchain-web3-toolkit/**` plus this change's
  evidence (git status shows no outside-claim paths).
- Spot-checked stellar derive shim and hyperliquid deploy-guardrails
  protocol: sources and guardrails present, nothing invented.
- Minor (non-blocking): trigger phrases are generic per chain; specialize
  per verb when filling protocols.
- Disposition: accepted. Worker `web3-scaffold` (tab w9:t24, pane w9:p25,
  session ses_d8b76515cffedwWIFBbHSt8JfB) retired after this review.
