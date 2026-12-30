# shared/bilingual-ac-qa-handoff Specification

## Purpose

Bilingual Acceptance Criteria carry stable ids so evidence maps to one
criterion. QA handoff stays generic: assignee, ready label, and stage
digest are optional consumer config.

## ADDED Requirements

### Requirement: Acceptance Criterion line shape

Bilingual issue bodies SHALL list each Acceptance Criterion as a Markdown
bullet, then an `AC-NN` id with at least two digits, then a checkbox.

#### Scenario: Linear-readable AC line passes

- **GIVEN** an AC item `- AC-01 [ ] Given stage. When the fan clicks Close all. Then login returns.`
- **WHEN** `detect.py` evaluates the brief
- **THEN** the AC-id check passes

#### Scenario: Legacy checkbox without id fails

- **GIVEN** an AC item `- [ ] Given stage. When the fan clicks Close all. Then login returns.`
- **WHEN** `detect.py` evaluates the brief
- **THEN** the gate denies the brief

#### Scenario: Id without a leading bullet fails

- **GIVEN** an AC item `AC-01 [ ] Given stage. When the fan clicks Close all. Then login returns.`
- **WHEN** `detect.py` evaluates the brief
- **THEN** the gate denies the brief

### Requirement: Generic QA handoff without a named lead

The QA handoff protocol SHALL keep the issue **In Review** and SHALL treat
QA assignee, ready label, and stage digest as optional consumer config.

#### Scenario: Missing assignee does not block handoff

- **GIVEN** `qaHandoff.assigneeId` is null
- **WHEN** engineering finishes RTRM
- **THEN** the issue stays **In Review** with the current assignee
