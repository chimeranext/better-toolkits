# git-hooks Specification

## Purpose

One installation path for repository git hooks, with observable parity
between the canonical hook sources and the active hook chain.

## Requirements

### Requirement: Single idempotent installer

The repository SHALL provide one documented installer for git hooks.
Running it twice SHALL produce the same hook configuration as running
it once.

#### Scenario: Second run makes no change

- **GIVEN** the installer already ran on a checkout
- **WHEN** it runs again
- **THEN** it reports no change and the hook configuration is identical

### Requirement: Parity check fails on a missing canonical check

The repository SHALL provide a parity check that enumerates the
canonical hook checks and verifies that the active chain runs each one.
A missing check SHALL exit non-zero and name the missing check.

#### Scenario: Removed hook is detected

- **GIVEN** a checkout with one canonical hook check removed
- **WHEN** the parity check runs
- **THEN** it exits non-zero and names that check

#### Scenario: Complete chain passes

- **GIVEN** a checkout with every canonical check active
- **WHEN** the parity check runs
- **THEN** it exits 0

### Requirement: No silent legacy backup

A legacy hook backup SHALL be removed only after its checks are proven
covered by the active chain, or ported first. It SHALL NOT remain as an
undocumented second source of truth.

#### Scenario: Legacy chain is redundant

- **GIVEN** `pre-push.legacy` whose checks all exist in the active chain
- **WHEN** the backup is removed
- **THEN** the parity check still passes
