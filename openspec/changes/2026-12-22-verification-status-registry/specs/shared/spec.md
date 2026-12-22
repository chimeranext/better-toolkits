# shared Specification

## ADDED Requirements

### Requirement: Dated verification status per skill

The repository SHALL keep a registry of verification records for skills. Each
record SHALL carry `state`, `host`, `reachable_from_linux`,
`data-last-checked`, `smoke-last-ran`, `smoke-result`, `dogfood-last-ran`,
`dogfood-result`, and `evidence`. Dates SHALL be ISO `YYYY-MM-DD` or `null`.

#### Scenario: A record without dates is invalid

- **GIVEN** a record that omits `data-last-checked`
- **WHEN** the checker runs
- **THEN** it fails and names the record and the missing field

#### Scenario: Verified requires dogfood evidence

- **GIVEN** a record with `state: verified` and `dogfood-last-ran: null`
- **WHEN** the checker runs
- **THEN** it fails and says that verified needs a dogfood date

### Requirement: Query lists answer what can be tested where

The checker SHALL print the skills that are host-blocked, smoke-pending, and
dogfood-pending. Host-blocked SHALL include the host and whether Linux can
reach it.

#### Scenario: Windows-native skills are listed

- **GIVEN** a record with `host: windows-native` and `reachable_from_linux: false`
- **WHEN** the checker prints the host-blocked list
- **THEN** the skill appears there with its host

### Requirement: Unrecorded skills shrink only

The checker SHALL count catalog skills with no record and compare the count
with a baseline file. A count above the baseline SHALL fail.

#### Scenario: New unrecorded skill fails

- **GIVEN** the baseline count and one more catalog skill without a record
- **WHEN** the checker runs
- **THEN** it fails and lists the unrecorded skills
