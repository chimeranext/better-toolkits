# Design — AC ids and generic QA handoff

## Paths

- Template / markers: `toolkits/make-no-mistakes-toolkit/templates/bilingual-issue-brief.md`, `docs/bilingual-format-standard.md`
- Portable BIB: `shared/references/engineering-standards/bilingual-issue-brief.md`
- Gate: `shared/hooks/bilingual/detect.py` (vendored into each toolkit via `sync-hooks-from-shared.sh bilingual`)
- EARS extract: `shared/references/ears/scripts/ears-lint.py`
- QA handoff: `shared/references/engineering-standards/qa-handoff.md`
- Config: `make-no-mistakes.config.example.json` → `qaHandoff`

## Multi-harness

`detect.py` stays the single detector for Claude, Cursor, and OpenCode adapters.

## Line shape

```markdown
- AC-01 [ ] Given … When … Then …
```

Bullet first (Linear list). Id before checkbox. Two-digit minimum.
