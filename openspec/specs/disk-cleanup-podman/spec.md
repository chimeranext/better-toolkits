# disk-cleanup — Living spec

This is the living specification for `disk-cleanup`. Requirements are added here
directly; there are no delta specs and no archive step.

## Requirements
### Requirement: Native podman image stage

`disk-cleanup.sh` SHALL provide a subcommand that prunes Podman images by
invoking `podman` directly, independent of any `docker` CLI.

#### Scenario: podman-images prunes unreferenced images

- **WHEN** an operator runs `disk-cleanup.sh podman-images`
- **THEN** the tool MUST invoke `podman image prune -a -f`
- **AND** MUST report reclaimed space measured as free-bytes delta on the storage filesystem (before vs after), not a tool-forecast
- **AND** MUST NOT require a `docker` CLI

#### Scenario: podman absent

- **WHEN** `podman` is not installed and an operator runs `disk-cleanup.sh podman-images`
- **THEN** the stage MUST log `SKIP: podman is not installed — nothing to do for this stage.`
- **AND** MUST NOT report `already clean`

#### Scenario: daemon unresponsive

- **WHEN** `podman` is installed but the daemon does not answer
- **THEN** the stage MUST log `SKIP: podman is installed but the daemon did not answer (see the error above).`
- **AND** MUST surface the underlying error (never silence stderr)

### Requirement: Native podman volume stage

`disk-cleanup.sh` SHALL provide a subcommand that prunes Podman volumes by
invoking `podman` directly.

#### Scenario: podman-volumes prunes reconstructible volumes

- **WHEN** an operator runs `disk-cleanup.sh podman-volumes`
- **THEN** the tool MUST invoke `podman volume prune -f`
- **AND** MUST report reclaimed space measured as free-bytes delta on the storage filesystem (before vs after)

#### Scenario: podman-volumes list-only

- **WHEN** an operator runs `disk-cleanup.sh podman-volumes --list-only`
- **THEN** the tool MUST NOT remove anything
- **AND** MUST print the volumes that would be pruned

### Requirement: Native podman measure

When `podman` is present, `measure` SHALL report Podman storage inventory.

#### Scenario: measure includes podman inventory

- **WHEN** an operator runs `disk-cleanup.sh measure` and `podman` is installed and reachable
- **THEN** the output MUST include Podman storage root, image count, and volume count (native `podman` queries)
- **AND** MUST NOT rely on a `docker` CLI

### Requirement: all sequence includes podman stages

The `all` subcommand SHALL run the Podman stages after the corresponding Docker stages.

#### Scenario: all runs podman images and volumes

- **WHEN** an operator runs `disk-cleanup.sh all` and both `docker` and `podman` are present
- **THEN** the sequence MUST include `stage_podman_images` and `stage_podman_volumes` after the Docker stages
- **AND** MUST stop early when `--target` GB is free

### Requirement: stderr never silenced

The Podman stages SHALL preserve stderr; a failed stage must not look like a clean one.

#### Scenario: stage failure is distinguishable from clean

- **WHEN** a Podman stage fails (non-zero exit from `podman`)
- **THEN** the failure MUST be surfaced (exit status preserved, stderr captured into the shared log)
- **AND** MUST NOT be reported as `already clean`

### Requirement: pkexec is preferred for elevation

When a stage needs root and the caller is not root, `disk-cleanup.sh` SHALL
re-exec via `pkexec` when `pkexec` is available. It SHALL NOT fall back to a
`sudo` invocation that cannot authenticate non-interactively. When elevation is
required but neither `pkexec` nor a working `sudo` is available, the stage SHALL
print an `ERROR` and exit non-zero; it SHALL NOT proceed unprivileged and SHALL
NOT report success.

#### Scenario: pkexec preferred over sudo

- **GIVEN** the caller is not root and `pkexec` is installed
- **WHEN** a stage requires elevation
- **THEN** the re-exec uses `pkexec`

#### Scenario: Elevation failure is loud

- **GIVEN** a stage requires elevation
- **WHEN** elevation does not produce a root re-exec
- **THEN** the stage prints `ERROR` and exits non-zero
- **AND** no deletion occurs

### Requirement: Deleting tools default to dry-run

Any script that deletes files SHALL default to `--dry-run` and SHALL print the
full plan (targets, counts, sizes) before mutating. `--apply` is required to
mutate. The dry-run plan SHALL be produced by the same code path that performs
the deletion, so the preview cannot drift from the action.

#### Scenario: No flag means dry run

- **GIVEN** `purge-orphan-docker-root.sh` is run with no flags
- **THEN** it is a dry run
- **AND** it prints the plan and exits 0
- **AND** it deletes nothing

#### Scenario: Apply requires the explicit flag

- **GIVEN** `purge-orphan-docker-root.sh --apply` is run
- **THEN** it performs the deletion described by the dry-run plan
- **AND** it reports the measured before/after free-space delta

### Requirement: Orphan docker root is purged without touching podman

`purge-orphan-docker-root.sh` SHALL refuse to run if the live container runtime's
root equals the target path. It SHALL target `/var/lib/docker` (or an explicit
`--path`) and SHALL NOT delete the rootless podman store
(`~/.local/share/containers/storage`). It SHALL check that no process holds the
target open before deleting.

#### Scenario: Refuses when target is the live runtime root

- **GIVEN** the live daemon's root equals the target path
- **WHEN** the script runs (dry or apply)
- **THEN** it exits non-zero with an ERROR and deletes nothing

#### Scenario: Podman store untouched

- **GIVEN** the live daemon is podman rootless
- **WHEN** the script applies
- **THEN** `~/.local/share/containers/storage` is not modified

#### Scenario: Open file handles block deletion

- **GIVEN** a process holds the target open
- **WHEN** the script runs with `--apply`
- **THEN** it refuses and exits non-zero rather than deleting an in-use directory

### Requirement: disk-cleanup exposes an orphan-docker-root stage

`disk-cleanup.sh` SHALL provide an `orphan-docker-root` subcommand that delegates
to `purge-orphan-docker-root.sh`, respects `--dry-run`/`--apply`, and honors
`--target` in the `all` sequence. It SHALL report the measured free-space delta.

#### Scenario: all includes the orphan stage

- **GIVEN** the orphan-purge script is present
- **WHEN** `disk-cleanup.sh all` runs without the target already met
- **THEN** the sequence includes `orphan-docker-root` after the existing stages
- **AND** stops early when `--target` GB is free
