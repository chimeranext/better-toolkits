# accounting-cr Specification

## ADDED Requirements

### Requirement: Costa Rica tax advisory skills with sourced numbers

The toolkit SHALL provide five skills: `tax-orient-cr-regime`,
`tax-plan-cr-calendar`, `tax-compute-cr`, `tax-advise-entrepreneur-cr`, and
`tax-advise-freelancer-cr`. Every numeric table SHALL cite the bundle edition
(2026-11-25) and its section. Each protocol SHALL keep the disclaimer that this
is not tax advice and a contador signs off.

#### Scenario: Compute a salary retention

- **GIVEN** a gross monthly salary of ₡1.500.000, 2 children, and a non-working spouse
- **WHEN** `tax-compute-cr` applies the 2026 brackets and credits
- **THEN** it shows each bracket only on the excess and reports ₡59.840 retained

#### Scenario: Independent activity credits are not reused

- **GIVEN** a user who already uses child credits on a salary
- **WHEN** `tax-compute-cr` computes the independent activity tax
- **THEN** it refuses to subtract the same credits again and says why

#### Scenario: A deadline is read, not guessed

- **GIVEN** the 2027 obligation calendar
- **WHEN** `tax-plan-cr-calendar` lists IVA
- **THEN** it states the 15th of each month and marks weekend/holiday shifts as pending confirmation in TRIBU-CR

#### Scenario: Structure advice stays conditional

- **GIVEN** a founder with two ventures and no company
- **WHEN** `tax-advise-entrepreneur-cr` compares PF and PJ options
- **THEN** it presents each option with its estimated tax, fixed cost, and risk, and names what a contador must confirm
