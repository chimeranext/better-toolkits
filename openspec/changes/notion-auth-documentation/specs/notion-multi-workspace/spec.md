# notion-multi-workspace Specification

## ADDED Requirements

### Requirement: Creation-time auth decisions documented
The Notion MCP documentation SHALL state, next to the token setup
steps: create the integration in the developer portal with the
target workspace fixed (`spaceId`), choose the static API token
method for private automation (OAuth is reserved for the official
hosted MCP and Marketplace-style apps), and use no expiration (or a one-year window with documented
rotation) for private tokens (shorter finite expiry only when
shared widely, with manual rotation in the TOML). The same rule SHALL be summarized in the
agent profile credential SSOT and referenced from the
`notion-content-ingestion` skill protocol.

#### Scenario: Creator chooses correctly first time
- **WHEN** a user creates an integration for a new workspace following the README
- **THEN** the token lands in the TOML for that workspace alias and works with the matching `workspace` parameter without a second creation attempt

#### Scenario: Source URLs travel with the guidance
- **WHEN** a reader questions any creation claim (portal behavior, SSE migration, data-source model)
- **THEN** the README source list links the exact upstream page that proves it

### Requirement: No obsolete secret-store references
Files under `shared/mcp/notion-chimeranext/` SHALL NOT mention the
legacy shared secrets env file. Canonical credential location is
the per-service TOML (`~/.config/notion/credentials.toml`); the
legacy env var remains documented only as a fallback name.

#### Scenario: Folder grep is clean
- **WHEN** a reader searches the server folder for the legacy secrets filename
- **THEN** zero matches remain
