# Proposal

## Why

The logistics toolkit has one reference skill. It has no operating
skills for warehouse work. It has no operating skills for inventory
control. It has no operating skills for transport work. The macro-plan
Fase 1 names eleven missing operating skills. Each skill maps to one
or more analyzed YouTube transcripts. The transcripts sit in §11 of
the macro-plan. Raw subtitle files sit in `/tmp/opencode/yt/subs/`.
This change turns those analyzed insights into repo skills. Each
protocol cites video id and timestamp for each key claim. No protocol
copies transcript text in bulk. Each protocol states the insight in
the author's own words. Then the protocol gives a work method.

## What Changes

- Add eleven SSS skills to `toolkits/logistics-toolkit/skills/`.
  - Warehouse: `warehouse-operate-storage`,
    `warehouse-reconcile-receipts`.
  - Inventory: `inventory-classify-abc`, `inventory-count-cycle`,
    `inventory-analyze-turnover`.
  - Transport: `transport-plan-routes`, `freight-calculate-costs`,
    `fleet-monitor-kpis`, `transport-measure-kpis`.
  - Lean logistics: `logistics-map-value-stream`,
    `logistics-audit-reverse`.
- Add one protocol per skill under
  `toolkits/logistics-toolkit/references/<slug>/protocol.md`. The
  protocol holds the substantive method. The `SKILL.md` file stays a
  thin SSS shim. The shim links to the protocol. The shim holds no
  duplicated body text.
- Register all eleven names in the `skills` catalog in
  `toolkits/logistics-toolkit/package.json`. The catalog then matches
  the folders on disk. Versions stay unchanged in this change. The
  marketplace version bump stays with the integration step.

## Capabilities

### New Capabilities

- `logistics-transcript-skills`: Eleven operating skills for the
  logistics toolkit. The skills cover warehouse storage and receipts.
  They cover ABC classification, cycle counts, and turnover. They
  cover route plans, freight costs, fleet KPIs, and transport KPIs.
  They cover value-stream maps and reverse-logistics audits.

### Modified Capabilities

- None. The existing `logistics-supply-chain` skill stays unchanged.

## Impact

- Code: new folders under `toolkits/logistics-toolkit/skills/` and
  `toolkits/logistics-toolkit/references/`. One catalog list changes
  in `toolkits/logistics-toolkit/package.json`.
- Runtime: no new binary. No new MCP server. The skills guide an
  agent that works with user data or spreadsheet data.
- Physical work stays human work. The skills act as copilots. They
  do not claim to move stock. They do not claim to drive vehicles.

## Non-goals

- No planning or costing SSOT skills. Fase 2 owns that scope.
- No root `marketplace.json` change. No other toolkit changes.
- No bulk copy of transcript text. Sources get paraphrase and cites.
- No download of new transcripts in this change.

## Success criteria

- Each protocol cites at least one video per key claim. Each cite
  gives video id plus timestamp or macro-plan §11 section.
- Each `SKILL.md` passes the SSS shim gate. Frontmatter name equals
  the folder name. The body holds only a title and a pointer line.
- The toolkit catalog lists exactly the skill folders on disk.
- The SSS gate and the catalog gate both pass after the last commit.
