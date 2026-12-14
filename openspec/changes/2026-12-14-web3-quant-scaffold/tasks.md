# Tasks — web3 + quant scaffolds

## Controller

- [x] Create stacked worktree `web3-quant-scaffold` from
  `origin/fix/canonical-dev-branch-name` (PR #213 head `7b0dd237`).
- [x] Write this change (proposal, design, specs, tasks).
- [x] Run `/subagents-opencode` workers (one implementer per task, sequential):
  - [x] `web3-scaffold` — `toolkits/blockchain-web3-toolkit/**` stubs only
    (118 skills; herdr tab w9:t24, retired after review).
  - [x] `quant-scaffold` — `toolkits/quant-trader-toolkit/**` stubs only
    (39 skills; herdr tab w9:t25, retired after review).
- [x] Task-review each worker diff (controller re-ran validation; both
  ACCEPTED, dispositions in the evidence files); retire workers (tab close
  + session delete).
- [x] Register both plugins (marketplace + web catalog, version 0.1.0); run
  `validate-skills.py` (157 skills OK), `check-skills-catalog.py` (24 units
  OK), marketplace sync (no drift), stale-shim check (OK).
- [x] `/dogfood` the scaffold (install-surface smoke: validate + catalog +
  sync + shim checks, all exit 0).
- [ ] Announced commits (CLG) + push; open stacked draft PR with base
  `fix/canonical-dev-branch-name`; merge only with explicit HITL OK.

## Workers (claims are exclusive)

- [ ] web3-scaffold: generate deterministic stubs from the contract manifest;
  verify counts and validation locally; report evidence file.
- [ ] quant-scaffold: generate deterministic stubs from the contract list;
  verify counts and validation locally; report evidence file.
