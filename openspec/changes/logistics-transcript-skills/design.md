# Design

## Context

Macro-plan §5 Fase 1 names the eleven skills. Macro-plan §11 gives
one insight sheet per analyzed video. Thirteen transcripts exist in
full. Seven transcripts cover logistics operations directly. They are
`YmG9MxCfdmM`, `coceRUnQW8w`, `NqIVRKitMYw`, `CGELh2yXKzA`,
`fotRYY5cPvM`, `_1imp-92Zbk`, and `XSKLHTkH2Mw`. One more transcript,
`quNqb4NzBIw`, covers production planning. It supports inventory
turnover only as a secondary source. The remaining Fase 1 playlist
items have catalog entries only. No transcript file exists for
PL1#7, PL1#8, PL1#9, PL1#10, PL1#11, PL1#12, PL1#13, PL1#17, PL1#18,
PL1#19, or PL1#29. This design does not invent timestamps for those
items. Affected protocols say so in a source-gap note. They build the
method from the closest verified transcript. They cite that source.

## Goals

- One thin SSS shim per skill. One substantive protocol per skill.
- One cite per key claim. Video id plus timestamp in every cite.
- Honest source gaps. No invented timestamps. No invented formulas
  presented as transcript content.
- Methods an agent can run with spreadsheet or user-supplied data.
- Clear hand-off to Fase 2 SSOT skills when they exist.

## Non-goals

- No Fase 2 planning or costing skills. Those live in manufacturing.
- No marketplace version bump. Integration owns that step.
- No software build. No route optimizer. No WMS product choice.

## Decisions

### D1: SSS placement follows the existing logistics skill

Each skill follows `logistics-supply-chain`. The shim sits at
`toolkits/logistics-toolkit/skills/<slug>/SKILL.md`. Frontmatter
`name` equals the folder name. Description lists use triggers. The
body holds one title line and one pointer paragraph. The pointer
links to `../../references/<slug>/protocol.md`. It ends with the
words `(protocol SSOT)`. The protocol sits at
`toolkits/logistics-toolkit/references/<slug>/protocol.md`. This
shape passes `.github/scripts/check-sss-shims.py` with no baseline
entry. The gate counts exactly two body paragraphs.

### D2: Protocol shape stays uniform across the eleven skills

Each protocol uses the same section order. Purpose states the job.
Inputs lists data the agent must request or read. Method gives
numbered steps. Formulas give equations only when a source states
them or arithmetic derives them. Outputs name the deliverable.
Guardrails stop unsafe or false claims. Sources tabulate video id,
timestamp, and paraphrased insight per key claim. Cross-references
name sibling skills and the Fase 2 SSOT by planned slug. Planned
slugs get a "not yet in repo; Fase 2" note. The text never presents
a planned skill as an installed one.

### D3: Source mapping per skill

- `warehouse-operate-storage`: `coceRUnQW8w` 0:47, 8:45, 11:23,
  12:52, 23:55. Support: `YmG9MxCfdmM` 7:47, 15:54, 30:58, 52:52.
- `warehouse-reconcile-receipts`: `coceRUnQW8w` 0:47, 8:45, 11:23.
  Support: `YmG9MxCfdmM` 49:21 and macro-plan §11 V1 sheet.
- `inventory-classify-abc`: `NqIVRKitMYw` 0:39, 1:05, 2:36.
  Support: `quNqb4NzBIw` 47:08 (ABC mention in planning context).
- `inventory-count-cycle`: `NqIVRKitMYw` 0:35–0:54 (review policy).
  Support: `coceRUnQW8w` 8:45 (receipt and dispatch records). Source
  gap: no cycle-count transcript exists in the download set.
- `inventory-analyze-turnover`: `YmG9MxCfdmM` 49:21–49:26.
  Support: `coceRUnQW8w` 3:18–3:24 and `quNqb4NzBIw` 49:03–53:28.
- `transport-plan-routes`: `CGELh2yXKzA` 3:11, 14:00, 30:04, 45:07.
  Support: `fotRYY5cPvM` 60:57 (load cubication as a constraint).
- `freight-calculate-costs`: `_1imp-92Zbk` 0:53, 14:44, 19:03,
  21:49, 25:53. Support: `fotRYY5cPvM` 20:19 (total logistics cost).
- `fleet-monitor-kpis`: `fotRYY5cPvM` 24:13–32 (indicator system),
  47:49–59:18 (maintenance). Support: `YmG9MxCfdmM` 43:00, 43:43.
  Source gap: PL1#7–#9 catalog entries only; no transcripts.
- `logistics-map-value-stream`: `XSKLHTkH2Mw` 3:55, 11:34, 17:00,
  20:08. Support: `coceRUnQW8w` 8:45 (records as map evidence).
- `logistics-audit-reverse`: `fotRYY5cPvM` 58:51–58:58 (reverse
  logistics as transport use). Support: `XSKLHTkH2Mw` 17:00, 20:08
  (waste catalog). Source gap: PL1#10 has no transcript file.
- `transport-measure-kpis`: `fotRYY5cPvM` 24:13–32. Support:
  `YmG9MxCfdmM` 43:00, 43:43, 50:29–51:46. Source gap: PL1#17–#19
  and PL1#29 have no transcript files.

### D4: Catalog update stays inside the toolkit package

`toolkits/logistics-toolkit/package.json` lists skill folder names
under `skills[0].skills`. This change adds the eleven names in
taxonomy order. It changes no other field. The catalog gate then
passes. Each commit that adds folders also adds the matching catalog
names. No commit leaves the catalog behind the folders.

### D5: Commit groups follow the taxonomy

Commit 1 adds OpenSpec artifacts only. Commit 2 adds warehouse and
inventory skills plus their catalog names. Commit 3 adds transport
skills plus their catalog names. Commit 4 adds lean-logistics skills
plus their catalog names. Commit 5 adds the evidence file. Each
commit message passes the CvC prose gate before the commit runs.

## Risks

- Subtitle text is automatic speech recognition output. Short quoted
  fragments can carry errors. Mitigation: paraphrase each insight.
  Cite the timestamp so a reader can check the raw subtitle file.
- Four skills rest partly on playlist catalog entries. Mitigation:
  source-gap notes state the limit. Closest verified transcripts
  carry the key claims.
- Fase 2 slugs do not exist yet. Mitigation: cross-references mark
  them as planned. A reader never mistakes them for live skills.
- Physical and human steps can look automated in prose. Mitigation:
  each protocol states the human execution boundary up front.
