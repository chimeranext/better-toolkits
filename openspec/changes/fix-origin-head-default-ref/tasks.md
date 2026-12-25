# Tasks

## 1. Detection

- [x] 1.1 Add the local `origin/HEAD` check to `shared/bootstrap/scripts/audit-repo-gitflow.sh` (PASS/FAIL with the fix command, INFO outside a matching clone)

## 2. Repair

- [x] 2.1 Refresh `origin/HEAD` in `shared/bootstrap/scripts/provision-dev-branch.sh` after setting the default branch

## 3. Standard and record

- [x] 3.1 Document the rule in `shared/references/engineering-standards/gitflow-trunk.md`
- [x] 3.2 Add this OpenSpec change with a delta spec and evidence

## 4. Verification

- [x] 4.1 Audit in the aligned clone: PASS
- [x] 4.2 Audit against a synthetic clone with `origin/HEAD` on main: FAIL with the fix line
