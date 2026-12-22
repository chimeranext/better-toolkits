# academic-scholar-research Specification

## ADDED Requirements

### Requirement: Single owner for scholarly research

The repository SHALL provide exactly one `academic-scholar-research` skill, owned
by `instructional-design-toolkit`. No other toolkit SHALL ship a skill with that
name or its former name `deep-research`.

#### Scenario: Only one copy exists

- **GIVEN** the skills catalogs of every toolkit
- **WHEN** the catalog check runs
- **THEN** `academic-scholar-research` appears only under
  `instructional-design-toolkit`, and `deep-research` appears nowhere outside the
  CHANGELOG

### Requirement: Scholarly sources are named with their access model

The protocol SHALL document Semantic Scholar, Consensus, and Elicit, each with
its access model (API key, MCP, OAuth), and SHALL require a citation per claim.

#### Scenario: Agent researches a topic

- **GIVEN** a research request for a course chapter
- **WHEN** the agent queries a scholarly source
- **THEN** each included claim carries a paper citation (DOI or URL), and the
  manifest records which source produced it

#### Scenario: Mutating call on the user's behalf

- **GIVEN** an Elicit session, review, or share to be created or changed
- **WHEN** the agent plans the call
- **THEN** it asks the user for an explicit yes first
