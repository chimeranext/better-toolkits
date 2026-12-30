# Proposal — robotics-data-simulation

## Why

Robotics programs need one path from recorded data to a trained policy.
Data arrives from robot logs, from simulation, and from human rigs.
Each source uses a different format, a different clock, and a different tool.
Agents without a protocol guess at entity names, timelines, and query surfaces.
Guesses produce silent data loss, wrong time alignment, and false training results.

This change adds six skills to `manufacturing-robotics-toolkit`.
Two skills cover Rerun data logging and recording queries.
Two skills cover IsaacLab humanoid training and teleoperated manipulation.
Two reference skills cover robot boards and the autonomous robots curriculum.

The macro-plan sections 5 (Phase 2E and 2F), 12.1, and 12.3 frame this scope.
The macro-plan file is not present in this worktree at execution time.
Scope therefore follows the subordinate contract plus verified upstream sources.
Upstream sources are the Rerun SDK documentation and repository.
Upstream sources also include the Berkeley Humanoid Lite repository.
Upstream sources also include the Introduction to Autonomous Robots sources.
The book chapter map follows `book.tex` input order in that repository.

## What Changes

- New capability `robotics-data-simulation` in `manufacturing-robotics-toolkit`.
- `skills/rerun-log-robotics-data/SKILL.md` with protocol SSOT in references.
- `skills/rerun-query-recordings/SKILL.md` with protocol SSOT in references.
- `skills/isaaclab-train-humanoid/SKILL.md` with protocol SSOT in references.
- `skills/humanoid-teleoperate-manipulate/SKILL.md` with protocol SSOT in references.
- `skills/robotics-boards-reference/SKILL.md` with protocol SSOT in references.
- `skills/autonomous-robots-reference/SKILL.md` with protocol SSOT in references.

Each skill follows the toolkit pattern. The SKILL.md file stays thin.
The `references/<slug>/protocol.md` file owns the full procedure.

## Capabilities

### New Capabilities

- `robotics-data-simulation`: multimodal robotics data logging with Rerun.
- `robotics-data-simulation`: recording inspection and dataframe or SQL queries.
- `robotics-data-simulation`: IsaacLab humanoid policy training on Berkeley Humanoid Lite.
- `robotics-data-simulation`: teleoperated humanoid manipulation with safety gates.
- `robotics-data-simulation`: robot board selection by requirement dimensions.
- `robotics-data-simulation`: autonomous robots curriculum map by book chapters.

### Modified Capabilities

- (none)

## Impact

- Affected toolkit: `toolkits/manufacturing-robotics-toolkit/`
- New files only. No existing skill file changes.
- The toolkit `package.json` skills catalog stays unchanged in this change.
- The controller syncs the catalog and the marketplace version afterwards.
- Root marketplace manifests stay unchanged in this change.
- No GPU, dataset, or robot hardware is required for this change.

## Non-goals

- No real IsaacLab training run in this environment. No GPU or dataset exists here.
- No real teleoperation session. No robot hardware exists here.
- No board ranking, price claim, or vendor recommendation.
- No copied text, figures, or exercises from the autonomous robots book.
- No change to `package.json` in the toolkit. The controller owns that sync.
- No change to the root marketplace manifest. The controller owns that bump.

## Success Criteria

- Six SKILL.md entries exist. Each entry points to its protocol SSOT file.
- Six protocol.md files exist. Each protocol states preconditions and pending items.
- The Rerun protocols name the MCP server, agent skills, and format importers.
- The humanoid protocols name IsaacLab layout, URDF, MJCF, and USD assets.
- The humanoid protocols name sim2sim validation before real deployment.
- The boards protocol gives selection dimensions. It asserts no ranking.
- The book protocol maps chapters in `book.tex` order. It copies no book text.
- `openspec validate` passes for this change.
- The skills catalog check failure is recorded as pending controller sync.
