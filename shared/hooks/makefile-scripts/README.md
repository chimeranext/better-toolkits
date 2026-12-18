# makefile-scripts hooks (MfS)

**On by default for audits / CI.** Opt-out when you need to.

Enforces **MfS — Makefile Scripts Only**
(`shared/references/engineering-standards/makefile-scripts-only.md`).

Blocks Makefiles whose recipe lines are not a call to a versioned script under
`scripts/` (or the documented monorepo twins under `shared/…/scripts/`).

Shared detector: [`detect.py`](detect.py).

## CLI

```bash
python3 shared/hooks/makefile-scripts/detect.py --makefile ./Makefile
python3 shared/hooks/makefile-scripts/detect.py --root .
# exit 0 allow · exit 2 deny
```

## Pre-commit

`.pre-commit-config.yaml` hook `makefile-scripts-only` calls
`adapters/pre-commit.sh` with `--root .`.

## Opt-out

| Mechanism | Effect |
|-----------|--------|
| `MNM_DISABLE_MAKEFILE_SCRIPTS_HOOK=1` | Skip adapters that call this detector |
| `CLAUDE_DISABLE_PLUGIN_HOOKS=1` | Skip all plugin hooks (Claude) |

The variable name follows the StS/NoSquash pattern
(`MNM_DISABLE_<AREA>_HOOK`).

## Tests

```bash
bash shared/hooks/makefile-scripts/tests/test-detect.sh
```

## Related

- Doctrine: `shared/references/engineering-standards/makefile-scripts-only.md`
- Sibling enforcement style: `shared/hooks/stderr/` (StS)
