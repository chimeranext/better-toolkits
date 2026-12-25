# SSS remediation of the 229 baselined skills

## Why

`.github/scripts/check-sss-shims.py` (PR #214) grandfathered 229 legacy
SSS (Slim Shim Skills) violations in
`.github/scripts/sss-shims-baseline.txt`. Each baselined `SKILL.md` either
has no protocol at `toolkits/<tk>/references/<skill_id>/protocol.md`, no
link to it, a bad link, or a body that is not exactly title plus one
pointer paragraph. Content must move to the protocol and the shim must
become slim without losing any paragraph.

## What changes

- For every baselined skill, move each body paragraph after the `#`
  title (except an existing canonical pointer paragraph) into
  `toolkits/<tk>/references/<skill_id>/protocol.md`, creating it with a
  `# <skill_id> — protocol` header when missing, or appending under
  `## Migrated from SKILL.md (SSS remediation)` only paragraphs not
  already present when it exists.
- Rewrite each `SKILL.md` body to canonical form: frontmatter
  byte-identical, existing title, one pointer paragraph with the
  correct relative href and a `Scope:` sentence.
- Regenerate the baseline with `--write-baseline` at the end; target is
  0 entries with the gate exiting 0.
- Record skipped skills with reasons as grouped blockers instead of
  forcing them (protocol collisions, multiple distinct protocol
  pointers, missing or unparseable frontmatter, repeated script error).

## Impact

- Affected: 229 `SKILL.md` shims and their protocol files across
  19 toolkits, plus `.github/scripts/sss-shims-baseline.txt`.
- No frontmatter changes; no skill names or catalog entries change.
- Verification: SSS gate, its fixture test, skills catalog check,
  `validate-skills.py` per touched toolkit, and a paragraph-count
  content-preservation audit (details in the evidence file).
