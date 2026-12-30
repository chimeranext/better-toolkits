# Design

## Context

Observed creation flow (2026-12-15, developer portal screenshot):
`Nueva conexión` dialog with name, fixed development workspace
(immutable after creation), authentication method radio (static API
token scoped to one workspace vs OAuth user token, multi-workspace,
Marketplace-ready), and token expiration (new; `Sin vencimiento`
selected). The custom server consumes static per-workspace tokens
from TOML (merged in #224); the official MCP consumes OAuth user
tokens (one selected workspace per connection).

## Decisions

### D1: Auth method guidance follows the server model, not preference

Static API token is the documented default for this server: one
token per workspace in TOML, no refresh flow, no per-user consent.
OAuth is documented as the official-MCP/Marketplace model and
explicitly not used here. Expiration guidance: no expiry, or a one-year
window with documented rotation, for private automation
(revoke/rotate manually from the portal); shorter finite expiry
only when a token is shared widely, accepting the renewal step in
the TOML. Both choices cite the portal behavior
observed at creation time.

### D2: Three documentation homes, one primary

- Primary: `shared/mcp/notion-multi-workspace/README.md` auth section —
  full comparison, steps, and source URL list. This is where a
  creator lands.
- SSOT summary: `shared/bootstrap/agents/better.md` credential
  section gets the two-sentence rule so any agent finds it without
  opening the server README. Cascade sync propagates it.
- Consumer pointer: `notion-content-ingestion` protocol gets an
  Authentication section that states it runs through the custom
  MCP (verbatim bookmarks), points at the README decision, and
  warns that the official MCP renders bookmarks opaque.

### D3: Source URLs are part of the deliverable

Every claim about portal behavior or API model links its source
(portal, MCP guide incl. SSE migration note, SDK repo, Workers
overview, databases guide, Postman collection, CLI guides) so the
next reader can re-verify instead of re-deriving. No `mcp-secrets`
file is mentioned anywhere in the Notion server folder.

### D4: Missing grant is reported as an owner action, never retried

Live probe (2026-12-15): an internal connection token returns 404
`object_not_found` until an owner grants content access. The public
API surface (CLI `ntn api ls`, 49 paths) carries no share,
permission, connection, or content-access endpoint, and the PATCH
specs for databases and data sources carry no sharing field; an
authenticated `ntn login` session acts as a different bot and only
passes through the same public API. So the grant is a manual owner
action by design (a self-granting bot would void scoping). The
server therefore appends one actionable sentence to every 404 —
naming the Content access tab, the direct per-connection URL when
the payload carries the integration id, and the no-endpoint fact —
instead of leaking the raw upstream message alone.

### D5: Package identity follows the registration name

Consumer-visible identity is the MCP registration key
(`<service>-multi-workspace` in the canonical installer). Every
multi-workspace server package SHALL carry that same identity in
its npm `name`, `bin`, and ViteMCP handshake `name`, with matching
patch versions. Folder paths stay unchanged (installer destination
paths are an internal migration, not naming), and historic spec or
changelog names stay as written.

## Risks

- Portal UI labels change over time; the docs describe the decision
  (static vs OAuth, expiry), which outlives labels, and cite the
  portal URL as the entry point to re-check.
