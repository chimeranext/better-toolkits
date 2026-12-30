# Tasks

## 1. Vendor the official packaged skill

- [x] 1.1 Extract with `gwscli skills install --dir <staging> --overwrite`; confirm the staging tree holds exactly the `gwscli` skill
- [x] 1.2 Write `shared/references/gwscli/protocol.md` (provenance header with binary version and date + extracted text verbatim) and thin shim `shared/skills/gwscli/SKILL.md`

## 2. Vendor the adapted community skills

- [x] 2.1 For each of `gwscli-shared`, `gmail-howto`, `gmail-triage`, `gdrive-howto`, `gdrive-recipe-find-large-files`, `gmail-recipe-create-filter`: protocol body from the adapted local copy under `shared/references/<name>/protocol.md`, thin shim `shared/skills/<name>/SKILL.md`
- [x] 2.2 Confirm no community-binary command remains as an instruction (provenance/gap mentions only) and every cited `gwscli` command exists in `--help` output

## 3. Register in catalog and bootstrap

- [x] 3.1 Add the seven names to `shared/skills/package.json` catalog; bump package version to `0.2.0`
- [x] 3.2 Add symlinks `shared/bootstrap/skills/<name> -> ../../skills/<name>` for all seven

## 4. Verify and publish

- [x] 4.1 Run the folder checks available offline: catalog hook via pre-commit on commit, grep audit from 2.2, protocol bodies match their sources (extracted file / adapted local copies)
- [ ] 4.2 Commit in logic groups (CvC, STE gate), push `feat/gwscli-skills`, open stacked draft PR with base `feat/google-workspace-gmail-tools`; retarget to `dev` after PR #221 merges; HITL merge, then remove this worktree
