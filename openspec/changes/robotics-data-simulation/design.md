# Design — robotics-data-simulation

## D1 — Rerun logging protocol

SSOT: `references/rerun-log-robotics-data/protocol.md`.
- Install surface is `rerun-sdk` from PyPI for Python projects.
- Session starts with `init`. The sink chooses spawn, file, or network.
- Timelines use sequence or timestamp. Each frame sets time before logging.
- Entity paths group cameras, lidar, joints, and transforms by robot part.
- Importers convert MCAP, LeRobot, URDF, and MJCF into `.rrd` recordings.
- Upstream agent skills install with `npx skills add rerun-io/rerun`.
- The Viewer blueprint is code. Layout changes stay reviewable in git.

## D2 — Rerun query protocol

SSOT: `references/rerun-query-recordings/protocol.md`.
- Inspection starts in the Viewer. Queries then move to dataframes or SQL.
- Dataframe queries read one recording. Catalog queries span many recordings.
- Time alignment and resampling happen before any metric computation.
- Chunk processing optimizes storage before large query workloads run.
- The MCP server exposes catalog tools and Viewer tools to agents.
- MCP catalog tools never delete data. Read-only mode exists for safety.
- Query results carry recording IDs. Results must stay reproducible.

## D3 — IsaacLab humanoid training protocol

SSOT: `references/isaaclab-train-humanoid/protocol.md`.
- The protocol follows the Berkeley Humanoid Lite repository layout.
- Environment and task definitions live in the IsaacLab extension folder.
- Robot descriptions ship as URDF, MJCF, and USD in the assets folder.
- Training entry points live under `scripts/rsl_rl/` in that repository.
- Commands run from the repository root. Python 3.11 is the stated baseline.
- Sim2sim validation with MuJoCo comes before any real robot deployment.
- A real training run needs a GPU and Isaac Sim. This environment has neither.
- The protocol therefore declares the training run as pending. It claims no run.

## D4 — Teleoperation protocol

SSOT: `references/humanoid-teleoperate-manipulate/protocol.md`.
- The protocol follows the `scripts/teleop/` entry points upstream.
- Connection check runs first. Solver and gripper tests run next.
- Idle mode runs before any commanded motion. Motion never starts cold.
- Real deployment uses only the lowlevel folder from the upstream repository.
- Safety gates stop the session on anomaly. No gate may be skipped.
- No teleoperation run happens here. No robot hardware exists here.

## D5 — Boards reference protocol

SSOT: `references/robotics-boards-reference/protocol.md`.
- Selection starts from a requirement vector. Rankings never come first.
- Dimensions cover compute, real-time control, interfaces, and power.
- Dimensions also cover software support, safety, and supply risk.
- Each candidate needs datasheet evidence. Each rejection needs a reason.
- The Robotics Lab compare surface must be checked at selection time.
- This change pins no board model, price, or vendor claim.
- The compare page URL was not pinned in this environment. That gap is recorded.

## D6 — Autonomous robots reference protocol

SSOT: `references/autonomous-robots-reference/protocol.md`.
- The map follows `book.tex` input order from the upstream repository.
- Core order: introduction, locomotion, kinematics, forces, grasping.
- Core order continues: actuators, sensors, vision, features, learning.
- Core order ends: task execution, mapping, planning, localization, SLAM.
- Trigonometry, linear algebra, and statistics act as support chapters.
- Each chapter row names prerequisites and the capability it unlocks.
- Each row links to the toolkit skill that exercises that capability.
- The protocol summarizes structure only. It copies no text or figures.
- The book uses a CC BY-NC-ND license per the subordinate contract.
- No derivative text from the book enters this toolkit.

## Boundaries

- `rerun-*` skills own data logging and queries. They own no training loop.
- `isaaclab-*` owns simulation training. It owns no data format conversion.
- `humanoid-teleoperate-*` owns teleoperation. It owns no policy training.
- `robotics-boards-reference` owns selection method. It owns no procurement.
- `autonomous-robots-reference` owns curriculum order. It owns no course content.

## Multi-harness impact

- Protocols are plain Markdown under `references/`. All harnesses read them.
- SKILL.md entries use standard frontmatter. No harness-specific syntax applies.
- No hook, command, or MCP configuration changes in this change.
