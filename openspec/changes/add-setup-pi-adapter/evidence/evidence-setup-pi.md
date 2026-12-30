# Evidence — add-setup-pi-adapter

Change: `add-setup-pi-adapter` (domain `area:meta`).
Branch: `feat/setup-pi-ssot-adapter`.
Worktree: `.agents/worktrees/setup-pi-ssot-adapter`, base `origin/dev`.
Date: 2026-12-28.

This addendum supersedes the 2026-12-15 evidence in this file. The earlier run
added the Pi adapter document and the protocol index. This run adds the
deterministic setup script. It corrects the adapter stance on `auth.json`. The
official Pi docs treat `auth.json` as the secret credential file. The script
derives it from `~/.agents/secrets.env`. The adapter must not say "do not
touch" without that exception. No secret value was printed in any command below.

## Files changed in this run

New files:

- `shared/bootstrap/scripts/setup-pi.sh`
- `shared/bootstrap/scripts/setup-pi.ps1`

Edited files:

- `shared/bootstrap/references/toolkits-initial-setup/adapters/setup-pi.md`
- `openspec/changes/add-setup-pi-adapter/proposal.md`
- `openspec/changes/add-setup-pi-adapter/design.md`
- `openspec/changes/add-setup-pi-adapter/tasks.md`
- `openspec/changes/add-setup-pi-adapter/specs/toolkits-initial-setup/spec.md`
- `openspec/changes/add-setup-pi-adapter/evidence/evidence-setup-pi.md` (this file)

Not in this change: the `docs.json` "How-tos" navigation edit stays aside as a
separate change. Its patch is kept outside this branch.

## Sources consulted

Official Pi documentation:

- `https://docs.earendil.com/pi/latest/configuration`
- `https://docs.earendil.com/pi/latest/models`
- `https://docs.earendil.com/pi/latest/providers`
- Local install docs, release 1.12.0: `providers.md`, `models.md`,
  `models-configuration.md`, `configuration.md`, `settings.md`.

Facts used:

- Agent directory defaults to `~/.pi/agent` (`configuration.md`).
- `auth.json` holds API key credentials as
  `{"<provider>":{"type":"api_key","key":"<value>"}}` and must stay private
  (`providers.md`).
- `enabledModels` defaults to all available models and controls startup
  selection and model cycling (`settings.md`).
- Custom providers are declared in `models.json` with `baseUrl`, `api`, and
  model ids. Pi does not auto-discover models for custom providers.
  (`models.md`, `models-configuration.md`).

## Commands and results

```text
$ bash -n shared/bootstrap/scripts/setup-pi.sh
[exit 0]
$ shellcheck shared/bootstrap/scripts/setup-pi.sh
[exit 0]
$ bash shared/bootstrap/scripts/setup-pi.sh --dry-run
  provider: nvidia
  model: nvidia/nemotron-3.5-super-vl-120b-a12b
  resolvable_providers: numes,nvidia,omniroute
  custom_models_providers: numes
  setup-pi: dry-run, no files written
[exit 0]
$ bash shared/bootstrap/scripts/setup-pi.sh
  setup-pi: wrote auth.json (0600) and settings.json and models.json
[exit 0]
$ bash shared/bootstrap/scripts/setup-pi.sh --check
  setup-pi: check: OK
[exit 0]
$ pi --list-models
numes     deepseek/deepseek-v4.1-flash:free
nvidia    nvidia/nemotron-3.5-super-vl-120b-a12b
[exit 0]
```

Observed Pi state after the apply run (names and modes only, no values):

- `~/.pi/agent/auth.json` mode `0600`, providers `numes,nvidia,omniroute`, each
  entry type `api_key` with a present key.
- `~/.pi/agent/settings.json` sets `defaultProvider: nvidia` and
  `defaultModel: nvidia/nemotron-3.5-super-vl-120b-a12b`, and has no
  `enabledModels` key.
- `~/.pi/agent/models.json` declares only `numes` (`baseUrl`
  `https://api.numes.ai/api/v1`, `api: openai-completions`, model
  `deepseek/deepseek-v4.1-flash:free`) because it is the only custom provider
  with both a resolvable key and a ranking model.
- `pi --list-models` lists `numes` and `nvidia` models in one list, which is
  the cross-provider cycle surface. Model identity keeps 3 values: inference
  provider, creator or namespace, model id.

## Honest pending items

- Interactive Ctrl+P cycling across providers was observed in a live Pi
  session on 2026-12-28 before this run. A real prompt on the `numes` model
  returned HTTP 429 "provider capacity is exhausted" from the provider. That
  is a provider capacity result, not an auth failure. Inference proof on
  `numes` stays pending until the provider has capacity.
- `openrouter` is not in the cycle: `~/.agents/secrets.env` has no
  `OPENROUTER_API_KEY`. `opencode` is `kind=builtin` with no `api_key_env` in
  the SSOT, and Pi does not read the OpenCode auth store. `omniroute` has a
  resolvable key but no `models.ranking` entry, so it gets an `auth.json`
  entry and no `models.json` entry.
- Gates `openspec validate`, the markdown prose gate, the commit message
  prose gate, and the SSS shim check run after this file is written. Their
  results are recorded in the commit history, not here.
