# rerun-log-robotics-data — protocol

## Purpose

Log one robotics episode as synchronized multimodal data with Rerun.
Cameras, lidar, joint states, and transforms land in one recording.
The Viewer then shows every stream on shared timelines.
Engineers debug perception, mapping, and control from that one artifact.

## Preconditions

- Pin a Rerun version. The upstream API still evolves between releases.
- Choose Python, Rust, or C++. Python ships through the `rerun-sdk` package.
- The Python SDK bundles the Viewer binary. Rust and C++ need a separate install.

## Install

```
pip install rerun-sdk        # Python, includes the Viewer
cargo add rerun              # Rust
npx skills add rerun-io/rerun  # upstream agent skills for coding agents
```

Verify the install before logging real data:

```
rerun --version
```

## Session shape

The minimal session follows the upstream quickstart pattern:

```python
import rerun as rr

rr.init("rerun_example_app")
rr.spawn()  # child-process Viewer; or rr.save("recording.rrd") for disk
rr.set_time("frame", sequence=42)
rr.log("path/to/points", rr.Points3D(positions, colors=colors))
```

Rules that follow from the data model:

1. **Init once per process.** Each recording gets one application name.
2. **Set time before each frame.** Sequence timelines suit frame counters.
3. **Timestamp timelines suit wall-clock sensors.** Pick per stream, not per habit.
4. **Log static data once.** Robot URDF trees and calibration stay static.
5. **Log temporal data per frame.** Sensor readings belong to their timeline tick.

## Entity paths and archetypes

Group streams by robot part. Keep paths stable across episodes.

```
robot/base/camera/rgb        -> image archetype
robot/base/lidar/points      -> point cloud archetype
robot/arm/joints             -> tensor or scalar time series
robot/base/transform         -> transform archetype (parent/child frames)
perception/detections        -> boxes or segments in camera space
```

- Coordinate frames connect through transforms, not through naming wishes.
- A transform tree must resolve at every queried time.
- Derived data (detections, segments, SLAM poses) logs as its own entities.
- Raw and derived streams stay separate. Derived streams never overwrite raw ones.

## Sinks and operating modes

| Sink | Use when |
|---|---|
| `spawn()` | Local debugging with the Viewer open |
| `save("episode.rrd")` | Episodes must persist for later queries |
| `connect_grpc()` | A remote or headless Viewer collects the stream |

Run `rerun --headless` on machines without a screen.
Multiple processes need distinct recordings or explicit sink ownership.

## Importing existing data

Convert once at ingestion. Keep the source file as evidence.

| Source | Path |
|---|---|
| MCAP (ROS 2 bags) | Rerun MCAP support decodes supported message formats into a recording |
| LeRobot dataset | LeRobot support loads episodes into Rerun entities |
| URDF | Loader turns the robot tree into static 3D entities and frames |
| MJCF | Loader turns the MuJoCo model into the same static structure |

State what conversion drops. Frame-rate decimation and unknown topics drop silently otherwise.

## Agent surfaces

- **MCP server:** ships with the CLI (`rerun mcp`). Claude Code registration:
  `claude mcp add rerun -- rerun mcp`. Other clients use command `rerun`, argument `mcp`.
- **Read-only mode:** `rerun mcp --catalog-read-only` blocks catalog writes by agents.
- **Agent panel:** the Viewer ships an in-app agent panel for the open recording.
- **Upstream skills:** `rerun-io/rerun` ships skills for the data model, blueprints, MCAP, LeRobot, robot models, and queries.

## Output contract

A logging task here returns all of the following:

1. The entity-path tree for the episode.
2. The timeline choice per stream, with reasons.
3. The sink choice and the resulting artifact path.
4. The importer choice for any pre-existing data, with known losses.
5. The pinned `rerun-sdk` version used.

## Anti-patterns

- **Loose files per sensor.** Unsynchronized files cannot be scrubbed together.
- **One wall-clock timeline for everything.** Frame counters and clocks answer different questions.
- **Overwriting raw streams with detections.** Debugging then becomes impossible.
- **Unpinned versions.** API drift breaks replay of older recordings.

## References (APA)

- Rerun Development Team. (2026). *Rerun — interface to robotics data*. https://github.com/rerun-io/rerun
- Rerun Technologies AB. (2026). *Rerun documentation: logging tutorial and data model*. https://rerun.io/docs
- Rerun Technologies AB. (2026). *Agent skills and MCP server guides*. https://rerun.io/docs/agents/mcp
