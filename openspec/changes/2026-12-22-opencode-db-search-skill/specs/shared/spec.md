# shared Specification

## ADDED Requirements

### Requirement: Read-only OpenCode session history search

The repository SHALL provide a skill and script that search the local OpenCode
session database (`~/.local/share/opencode/opencode.db`) in read-only mode.
The script SHALL NOT write to the database. It SHALL group matches by session
with the session title and date. It SHALL redact token-like strings by default.

#### Scenario: Find where a topic was discussed

- **GIVEN** a local OpenCode database with sessions that mention a term
- **WHEN** the script searches that term
- **THEN** it prints each matching session with its date and title, and the
  context around every match

#### Scenario: Secrets are not printed

- **GIVEN** a matching row that contains a token-like string
- **WHEN** the search prints the row context
- **THEN** the token is masked unless the caller explicitly disables redaction

#### Scenario: The database is untouched

- **GIVEN** any database file
- **WHEN** any subcommand runs
- **THEN** the file hash is identical before and after

#### Scenario: Missing tables degrade gracefully

- **GIVEN** a database that lacks one of the optional tables
- **WHEN** the script runs
- **THEN** it reports the missing table and continues with the rest
