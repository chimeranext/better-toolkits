# Proposal — fetch_tree handles block children

**Change:** `2026-12-22-notion-fetch-tree-blocks`
**Domain:** `area:meta` (shared MCP)

## Why

`fetch_tree` failed on a real page whose sections are blocks (toggles or
columns) that contain nested pages:

`Notion API 400: Provided ID 28641c6f-db3b-8048-be15-f7b7fe98ff41 is a block,
not a page. Use the retrieve block API instead.`

Root cause: in the drain loop, `kindOf(nid).catch(() => ({ kind: "page" }))`
assumed "page" when an id is neither a page nor a database, so it called
`/pages/<block-id>`. A queued `children` kind had no handler either.

## What

Extend, without replacing, the working page/database paths:

- Add `spliceBlock(blockId, depth)`: list the block children, render them, and
  record the result as a page entry.
- The drain loop now handles `kind === "children"` directly, and an id that
  resolves to neither a page nor a database is spliced as a block instead of
  being fetched as a page.

## Success criteria

- [ ] Nested toggles are captured instead of crashing.
- [ ] A queued id that is a block does not reach `/pages/` as a page fetch.
- [ ] The existing page/database behavior is unchanged (all previous tests pass).
- [ ] New regression tests cover both cases.

## Out of scope

- The Notion block rendering types (tables, columns) already supported.
- Other MCP servers.
