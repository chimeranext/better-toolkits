# shared-mcp Specification

## ADDED Requirements

### Requirement: fetch_tree traverses block children

`fetch_tree` SHALL traverse block children (toggles, columns, and other blocks
with `has_children`) instead of requesting them as pages. An id that resolves
to neither a page nor a database SHALL be treated as a block. The existing
page and database traversal SHALL keep its behavior.

#### Scenario: Nested toggle

- **GIVEN** a page with a toggle that contains another toggle with a paragraph
- **WHEN** `fetch_tree` runs
- **THEN** the paragraph text appears in the output and no `/pages/<block-id>` request fails the run

#### Scenario: Queued id that is a block

- **GIVEN** a queued id for which both `/pages/<id>` and `/databases/<id>` return `validation_error`
- **WHEN** the drain loop processes it
- **THEN** it lists `/blocks/<id>/children` and records them, instead of fetching it as a page

#### Scenario: Page and database roots unchanged

- **GIVEN** a page root and a database root
- **WHEN** `fetch_tree` runs
- **THEN** the previous page/database tests still pass
