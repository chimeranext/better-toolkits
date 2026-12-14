# Solution-interview-psm — delta spec

## ADDED Requirements

### Requirement: Full Van Westendorp PSM in pricing section

The Solution Interview template SHALL include the four canonical PSM questions in the
"Preguntas de Precio (Pricing)" section, labeled P1–P4. Each question SHALL render as an
HTML `<details>/<summary>` block with a short-answer field.

#### Scenario: Interviewer reads the pricing section

- **WHEN** an interviewer opens `entrevista-solucion.md`
- **THEN** the pricing section shows P1 (too expensive to buy), P2 (too cheap to trust),
  P3 (expensive but still buy), and P4 (a bargain)
- **AND** each question keeps the `<details>/<summary>` markup and a `₡____`/`%____` field

### Requirement: Reference-unit step

Before the four PSM questions, the template SHALL ask the interviewer to define the
reference unit for the numeric answers (currency `₡____` or fee `%____`).

#### Scenario: Interviewer records a fee

- **WHEN** the price is a fee expressed as a percentage
- **THEN** the reference-unit field is set to `%____`
- **AND** all four PSM answers use that same unit

### Requirement: Analysis note after data collection

The template SHALL include a short analysis note explaining how to read the four curves:
the intersection of P1 and P2 yields the optimal price point (OPP), and the intersection of
P3 and P4 yields the acceptable price range.

#### Scenario: Team analyzes collected answers

- **WHEN** the team collects the four PSM answers from interviews
- **THEN** the note explains that P1∩P2 gives the OPP and P3∩P4 gives the acceptable range

### Requirement: Preserve price-model options

The three "[Opción de precio N] … ¿Le parece asequible?" lines and the "¿Cuál modelo de
precio prefiere?" `<details>` block SHALL remain unchanged.

#### Scenario: Reviewer compares sections

- **WHEN** a reviewer diffs the template
- **THEN** the price-model options and the preference question are byte-identical to the
  pre-change version
