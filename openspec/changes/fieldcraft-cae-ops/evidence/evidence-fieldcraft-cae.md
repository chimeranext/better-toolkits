# Evidence: fieldcraft-cae-ops (Wave 2-E)

## Scope executed

Branch `feat/fieldcraft-cae-ops` (base `origin/dev` @ `39e7cbc8`),
worktree `.agents/worktrees/fieldcraft-cae`. No push was made.
Only claimed paths were staged (never `git add -A`):

- `openspec/changes/fieldcraft-cae-ops/**`
- `toolkits/manufacturing-robotics-toolkit/skills/{fieldcraft-mesh-hex,fieldcraft-solve-fea,fieldcraft-simulate-cfd,fieldcraft-verify-oracle}/SKILL.md`
- `toolkits/manufacturing-robotics-toolkit/references/{fieldcraft-mesh-hex,fieldcraft-solve-fea,fieldcraft-simulate-cfd,fieldcraft-verify-oracle}/protocol.md`

Not touched (out of scope, controller integrates):
`toolkits/manufacturing-robotics-toolkit/package.json`,
root `.claude-plugin/marketplace.json`, the existing
`toolkits/3d-graphics-cad-toolkit` `cae` skill.

## Files created

| File | Lines |
|---|---|
| `openspec/changes/fieldcraft-cae-ops/proposal.md` | 68 |
| `openspec/changes/fieldcraft-cae-ops/design.md` | 140 |
| `openspec/changes/fieldcraft-cae-ops/tasks.md` | 33 |
| `openspec/changes/fieldcraft-cae-ops/specs/fieldcraft-cae-ops/spec.md` | 90 |
| `toolkits/manufacturing-robotics-toolkit/skills/fieldcraft-mesh-hex/SKILL.md` | 12 |
| `toolkits/manufacturing-robotics-toolkit/skills/fieldcraft-solve-fea/SKILL.md` | 13 |
| `toolkits/manufacturing-robotics-toolkit/skills/fieldcraft-simulate-cfd/SKILL.md` | 13 |
| `toolkits/manufacturing-robotics-toolkit/skills/fieldcraft-verify-oracle/SKILL.md` | 12 |
| `toolkits/manufacturing-robotics-toolkit/references/fieldcraft-mesh-hex/protocol.md` | 197 |
| `toolkits/manufacturing-robotics-toolkit/references/fieldcraft-solve-fea/protocol.md` | 175 |
| `toolkits/manufacturing-robotics-toolkit/references/fieldcraft-simulate-cfd/protocol.md` | 205 |
| `toolkits/manufacturing-robotics-toolkit/references/fieldcraft-verify-oracle/protocol.md` | 120 |

## Commits (logical groups, CvC)

| SHA | Message |
|---|---|
| `2b1f9d1a` | `docs(fieldcraft-cae): add openspec change for fieldcraft cae operation skills` |
| `0000d693` | `feat(manufacturing): add fieldcraft mesh hex and solve fea skills` |
| `f4dd82a6` | `feat(manufacturing): add fieldcraft simulate cfd and verify oracle skills` |
| (this file) | `docs(fieldcraft-cae): record fieldcraft cae evidence and pending smoke` |

All four messages were validated before commit with
`python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg <file>`
→ exit 0 each. The contract file `subordinate-fieldcraft-cae.md`
was deleted before the last commit (it is also gitignored by
`.gitignore:67 subordinate-*.md` and was never staged).

## Commands run and results

### Upstream doc fetch (raw GitHub, branch `develop`)

Python `urllib` fetch of every contract path into
`/tmp/opencode/fieldcraft-docs/`. All OK (bytes):

- Structural: elements 97214, materials 34953, material-library 13941,
  nonlinear-static 47473, implicit-dynamics 17852, explicit-dynamics 33038,
  frequency 17095, buckling 15155, contact 44619, heat-transfer 29633.
- Fluid: lattice-boltzmann 31057, finite-volume 18023,
  boundary-conditions 61689, turbulence 46638, les 39804, free-surface 10451.
- `docs/features.md` 28767, `docs/oracle.md` 300766, `docs/mcp.md` 26690,
  `README.md` 17032, `docs/recipes/netgen-mesh-export.md` 4375.
- Formats (via GitHub API contents listing): fieldcraft 29521,
  results 16660, tagged-mesh 5211, vol 6108, vtk-results 6669.
- Secondary (cited where the protocol needs them): manual index,
  linear-static, supports, harmonic, finite-volume-analysis,
  meshing recipes README. Git tree via API: 2630 blobs, not truncated.

### Citation audit (every cited command exists upstream)

Script: extract backticked `mesh|solve|model|geometry|interaction|results|file|deck|edit.*`
plus JSON `"command"` values from the 4 protocols; substring-match each
against the fetched upstream corpus.

Result: mesh-hex 44 commands, solve-fea 32, simulate-cfd 15,
verify-oracle 5 — **0 missing**; every cited `docs/...md` path exists
in the fetched tree. Log: `/tmp/opencode/logs/citation-audit.log`.

### Local checks

| Command | Result |
|---|---|
| `fieldcraft --version` | **exit 127** — `fieldcraft: orden no encontrada` (not installed) |
| `ls ~/.cargo/bin/fieldcraft ~/.local/bin/fieldcraft` | both absent |
| `python3 .github/scripts/check-sss-shims.py` | exit 0 — `566 skills, 0 new violation(s)` / `OK (shrink-only baseline holds)` |
| `python3 .github/scripts/check-prose-standards.py` | exit 0 — shrink-only baseline holds |
| `bash shared/scripts/check-mcp-status.sh` | exit 0 (one auth warning, not a failure) |
| `bash shared/bootstrap/scripts/sync-better-profile.sh --check --quiet` | exit 0 |
| `python3 .github/scripts/marketplace_versioning.py sync` | exit 0, no tree changes |
| `python3 .github/scripts/check-skills-catalog.py` | **exit 1** — see BLOCKED below |
| pre-commit on each commit (all hooks except the skipped one) | Passed |

STE markdown lint (`prose_gate.py markdown`) reports semicolon and
long-sentence findings in the new protocol prose. That gate guards
engineering-standards files and commit messages; both pass. The
protocol bodies were not rewritten to STE, matching neighbouring
protocol files in this toolkit.

## BLOCKED (out of scope, controller step)

`skills-catalog-check` (`.github/scripts/check-skills-catalog.py`)
fails by design until the controller registers the four names:

```text
SKILLS CATALOG DRIFT:
  - manufacturing-robotics-toolkit: missing_in_catalog=['fieldcraft-mesh-hex', 'fieldcraft-simulate-cfd', 'fieldcraft-solve-fea', 'fieldcraft-verify-oracle'] not_on_disk=[]
```

The contract assigns `package.json` to the controller, so the three
skill commits used `SKIP=skills-catalog-check` (that single hook
only; every other hook ran and passed). Controller action before
push/merge: run `.github/scripts/sync-skills-catalog.py`, bump the
toolkit version per the marketplace SSOT rule, then re-run
`check-skills-catalog.py` to exit 0. Do not merge this branch while
the catalog drifts.

## Pending smoke (binary absent — NOT executed)

`fieldcraft-cli` is not installed on the authoring machine
(exit 127 above). No mesh, solve or oracle run was executed, and no
protocol claims otherwise. Exact smoke to run after install
(release package, Nix, or `cargo build --release -p fieldcraft-cli`):

```sh
fieldcraft-cli commands
fieldcraft-cli run <script.json>        # geometry.open + mesh (hex/tet) + mesh.quality
fieldcraft-cli mcp --headless           # then execute solve.static on a clamped cantilever
```

Acceptance for the smoke: `mesh.quality` zero certified failures;
cantilever tip deflection within 0.5% of the oracle reference
(`cantilever-hex20`/`cantilever-tet10` in `docs/oracle.md`);
reactions balance applied loads. Until then every protocol command
is doc-verified (citation audit above), not run-verified.

## Uncertainties

- Upstream `develop` moves nightly. Command ids and parameters were
  verified against the fetched snapshot (2026-12-15); each protocol
  instructs the agent to confirm with `fieldcraft-cli commands` /
  MCP `list_commands` at run time.
- Oracle counts quoted from `docs/oracle.md` header at fetch time
  (630/640 pass, 10 known failures, 151 active cases, 6 pending).
  The older README figure (170/176 in 50 cases) is stale; the
  verify-oracle protocol flags it.
- Substring citation audit proves each command id appears upstream;
  it does not prove parameter-level correctness. Parameter tables
  were transcribed from the cited manual sections (Synopsis/
  Parameters) and cross-checked against `docs/features.md`.
- SSS check reports 566 skills; the count does not increment for
  the four new folders in its output, but it exits 0 with no new
  violations. Recorded verbatim above rather than explained away.
