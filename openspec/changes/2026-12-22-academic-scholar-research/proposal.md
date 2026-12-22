# Proposal — academic-scholar-research as the single owner skill

**Change:** `2026-12-22-academic-scholar-research`
**Domain:** `toolkit:instructional-design-toolkit`

## Why

`deep-research` existed in three toolkits. The three `SKILL.md` files were
byte-identical, but two different protocols lived behind them (instructional
design 6.9 KB, logistics and schematics a shared 4.7 KB copy). A name that
means three different things breaks `skills add --skill` and the verification
registry, which keys by name.

The skill is also more than generic research: it produces course chapters for
the academy. Its owner is the instructional-design toolkit.

## What

1. Rename `deep-research` to `academic-scholar-research` in
   `instructional-design-toolkit` (skill, protocol, command).
2. Delete the skill and protocol from `logistics-toolkit` and
   `schematics-pcb-design-toolkit`, and drop their catalog and doc entries.
3. Extend the protocol with scholarly sources:
   - Semantic Scholar Academic Graph API (free, shared rate limit, key raises it).
   - Consensus (MCP connector or REST `GET https://api.consensus.app/v1/search`).
   - Elicit (API v2 `https://elicit.com/api/v2`, MCP `https://elicit.com/api/mcp`
     with OAuth 2.0).
   With rules: one citation per claim, no keys in output, rate-limit backoff,
   explicit consent for mutations, and per-reference source tracking.
4. Update the enricher script header and the toolkit docs.

## Success criteria

- [ ] One skill folder with the new name exists, and only in
      `instructional-design-toolkit`.
- [ ] No `deep-research` reference remains outside the CHANGELOG.
- [ ] The three toolkits' catalogs match disk (`check-skills-catalog`).
- [ ] The protocol names the three scholarly sources with their access model.

## Out of scope

- Running live scholarly queries (no API keys in this environment).
- The other research toolkits' content.
