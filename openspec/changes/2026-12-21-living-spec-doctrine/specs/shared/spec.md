# shared Specification

## ADDED Requirements

### Requirement: Living-spec sync is the documented post-ship step

The repository documentation SHALL describe the post-ship step as running the
sync engine (`opsx-sync-apply`), which updates `openspec/specs/` and moves the
change to the archive in one step. Documentation SHALL NOT present archiving as
a separate manual suggestion.

#### Scenario: Agent closes a change cycle

- **GIVEN** a change merged to `dev`
- **WHEN** the agent closes its cycle
- **THEN** it runs the sync engine and commits the living-spec update on a branch

#### Scenario: No separate archive suggestion

- **GIVEN** any agent guidance file
- **WHEN** it describes the post-ship step
- **THEN** it names the sync engine, not a standalone archive action
