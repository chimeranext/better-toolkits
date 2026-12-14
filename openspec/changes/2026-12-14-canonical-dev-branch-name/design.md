# Design

## Decision

Use `dev` as the canonical integration branch name everywhere in machine
and normative text. Keep develop only as a one-time gloss on first mention
in the GGT purpose section so new readers map the role to the familiar word.

## Compatibility

- The audit script accepts both `--require-dev` and `--require-develop`.
- PRDS integration-base detection accepts `dev` and keeps older synonyms.
- Historical records (archived changes, past PR text) are not rewritten.

## Verification

- Run the GGT audit against this repository with `--require-dev` and with
  the legacy `--require-develop` alias. Both must report ALL PASS.
- Grep the touched normative files: no standalone `develop` remains except
  the intentional gloss and compatibility aliases.
