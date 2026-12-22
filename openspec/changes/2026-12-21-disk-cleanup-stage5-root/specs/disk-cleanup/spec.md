# disk-cleanup — delta spec (stage 5 root resolution)

## ADDED Requirements

### Requirement: Stage 5 elevated default roots

Stage 5 SHALL resolve `WORK_REPO_ROOT` and `BUILD_SCAN_ROOT` defaults
before elevation to `$HOME/Documentos/GitHub`. The root `/` SHALL NOT
be used as a default discovery root. Explicit caller-provided values
SHALL keep working unchanged.

#### Scenario: Elevated run without overrides

- Given no `WORK_REPO_ROOT` or `BUILD_SCAN_ROOT` in the environment
- When stage 5 re-executes under elevation
- Then discovery starts at the real `$HOME/Documentos/GitHub` paths
  resolved before elevation

#### Scenario: Explicit override honored

- Given `WORK_REPO_ROOT` set to a fixture root by the caller
- When stage 5 runs
- Then discovery is scoped to that root exactly as before this change

### Requirement: Stage 5 discovery depths cover real layouts

Repository discovery SHALL reach a `.git` directory at depth 3 below
the designated GitHub root, depth 5 below `$HOME`, and depth 6 below
`/`. The `$HOME` fallback SHALL use maxdepth at least 6; the
whole-disk fallback SHALL use maxdepth at least 8.

#### Scenario: Nested org layout discovered

- Given repositories at `$HOME/Documentos/GitHub/<org>/<repo>/.git`
- When stage 5 discovers repositories with default roots
- Then every such repository appears in the discovery list

### Requirement: Zero-repository discovery fails loud

When all discovery branches find zero repositories, stage 5 SHALL
print an `ERROR` line naming the roots and depths tried and SHALL
exit non-zero, in both list-only and apply modes. Every run SHALL
print the discovered repository count. Empty discovery SHALL NOT
exit with success.

#### Scenario: Empty tree stops the stage

- Given a fixture tree with no git repositories
- When stage 5 runs discovery
- Then the stage exits non-zero with an `ERROR` line and deletes
  nothing

#### Scenario: Normal run reports its count

- Given at least one discovered repository
- When stage 5 runs
- Then output includes the discovered repository count before any
  collection or deletion step
