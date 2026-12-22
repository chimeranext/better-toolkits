# rerun-query-recordings — protocol

## Purpose

Answer questions over logged robotics data without guessing at surfaces.
One recording gets dataframe queries. Many recordings get catalog SQL.
Multi-rate streams get time alignment before any metric is computed.
Every answer names the recordings and entities behind it.

## Preconditions

- A `.rrd` recording or a registered catalog dataset exists.
- The Rerun version matches the recording era. Pin both versions.
- No live recording was produced in this environment. Queries here are protocol-level.

## Query surfaces by question shape

| Question shape | Surface |
|---|---|
| "What does this episode show?" | Viewer inspection first |
| "What is joint 3 at frame 100?" | Dataframe query on one recording |
| "Which recordings contain lidar?" | Catalog search (MCP catalog tools or Rerun DB) |
| "Peak speed per run across the dataset?" | Catalog SQL over segment properties |
| "Show camera beside lidar on my screen" | Viewer blueprint edit (GUI or MCP Viewer tools) |

## Procedure

1. **Inspect before querying.** Open the recording in the Viewer.
2. **Name the entity paths.** Check streams exist at the queried times.
3. **Pick the timeline.** Sequence and timestamp timelines answer differently.
4. **Align before computing.** Resample multi-rate streams to one timeline.
5. **Query at the right scope.** Dataframes for one recording, SQL for catalogs.
6. **Process chunks when scale demands it.** Chunk processing optimizes storage first.
7. **Export only after alignment.** Training export consumes the aligned result.
8. **Report provenance.** Recording IDs, entities, timeline, and versions go in the answer.

## Time alignment rules

- Alignment is a modeling decision. State the target timeline and rate.
- Nearest, previous, and interpolated joins give different metrics.
- Static entities (URDF trees, calibration) join without resampling.
- Images and video join by nearest timestamp unless the task states otherwise.

## MCP server surface

The MCP server ships with the CLI:

```
pip install rerun-sdk
claude mcp add rerun -- rerun mcp
rerun mcp --catalog-read-only   # safe default for question answering
```

Verified capabilities from the upstream guide:

- Catalog tools find recordings and query values with SQL.
- Catalog tools can create datasets and register recordings.
- Catalog tools never delete or replace data. Check changes before they run.
- Viewer tools edit layout blueprints and trace transform connectivity.
- Viewer tools read and change app settings such as the memory limit.
- Neither surface reads secrets such as map tokens.

Run the catalog in read-only mode when the task only asks questions.

## Training handoff

- The upstream dataloader streams recordings directly into training.
- Export to LeRobot datasets is supported for training pipelines that need files.
- Curated time spans can select episode segments before export.
- Provenance travels with the export: source recording IDs and query definition.

## Output contract

1. The question restated as an entity, timeline, and scope triple.
2. The surface chosen, with the reason alternatives were rejected.
3. Alignment and resampling choices, when streams are multi-rate.
4. Result values with recording IDs attached.
5. Pinned Rerun version and recording identifiers for reproducibility.

## Anti-patterns

- **Computing metrics before alignment.** Multi-rate joins then invent data.
- **SQL over one file.** Catalog SQL exists for cross-recording questions.
- **Answers without recording IDs.** Such answers cannot be verified later.
- **Agent writes without a check.** Catalog changes are shared state.

## References (APA)

- Rerun Technologies AB. (2026). *Query a dataset: dataframe queries and catalog tables*. https://rerun.io/docs/process/get-data-out
- Rerun Technologies AB. (2026). *MCP server guide: catalog tools and Viewer tools*. https://rerun.io/docs/agents/mcp
- Rerun Development Team. (2026). *Rerun repository: chunk processing and dataloader training*. https://github.com/rerun-io/rerun
