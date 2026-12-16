# notion-datasource-api Specification

## Purpose
Database row queries in the custom Notion MCP server use the
Notion API `2025-09-03` data source model: resolve the database to
its first data source, then query that data source.

## ADDED Requirements

### Requirement: API version 2025-09-03 on every call
The server SHALL send `Notion-Version: 2025-09-03` on every Notion
API request and SHALL NOT call the legacy
`POST /v1/databases/{database_id}/query` endpoint.

#### Scenario: Every request carries the new version
- **WHEN** any tool runs against the mocked API
- **THEN** every captured request carries header
  `Notion-Version: 2025-09-03`
- **AND** no request targets `/v1/databases/{id}/query`

### Requirement: Resolve database to first data source before querying
`query_database` SHALL retrieve the database, take the first entry
of its `data_sources` array in the order returned, and query
`POST /v1/data_sources/{data_source_id}/query`. When the database
returns several data sources, the server SHALL query only the
first one and SHALL NOT add a parameter to select another.

#### Scenario: Single-source database resolves then queries
- **WHEN** `query_database` runs for a database whose retrieve
  response lists one data source
- **THEN** the server requests `GET /v1/databases/{id}` and then
  `POST /v1/data_sources/{data_source_id}/query`
- **AND** the tool returns that data source rows as flat
  title/URL/properties entries, as before

#### Scenario: Multi-source database queries the first data source only
- **WHEN** the retrieve response lists two data sources
- **THEN** only the first data source id receives a query request

#### Scenario: Database with no data sources fails without querying
- **WHEN** the retrieve response has an empty or missing
  `data_sources` array
- **THEN** the call fails naming the database id
- **AND** no data source query request is issued

### Requirement: Cursor pagination on the data source query
The server SHALL page through the data source query with
`start_cursor` until `has_more` is false, collecting all rows, as
the legacy database query did.

#### Scenario: Second page continues on the same data source
- **WHEN** the first data source response sets `has_more: true`
  with a `next_cursor`
- **THEN** the next request posts the same data source path with
  that `start_cursor`
- **AND** the result contains rows from every page

### Requirement: fetch_tree database rows come from the data source
`fetch_tree` SHALL keep its page/database probe for the root and
SHALL fetch database rows through the data source resolution,
reusing the database object it already retrieved for the title.

#### Scenario: Database root lists data source rows
- **WHEN** `fetch_tree` root is a database
- **THEN** the page markdown lists the rows returned by the data
  source query under the database title

### Requirement: 404 content-access hint preserved on the new path
A 404 from the retrieve-database call or from the data source
query SHALL keep the owner-action content-access hint, including
the exact connection URL when the payload names the integration.

#### Scenario: Resolve 404 keeps the grant hint
- **WHEN** `GET /v1/databases/{id}` returns 404
  `object_not_found` with an `integration_id`
- **THEN** the error text contains the content-access hint and
  the `developers/connections/{integration_id}` URL
