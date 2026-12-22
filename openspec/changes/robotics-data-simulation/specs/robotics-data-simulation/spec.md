# robotics-data-simulation Specification

## Purpose

Robotics data and simulation capability for the manufacturing robotics toolkit.
It covers multimodal data logging, recording queries, humanoid training.
It also covers teleoperated manipulation, board selection, and curriculum order.
It asserts no executed training run and no hardware session.

## ADDED Requirements

### Requirement: Rerun robotics data logging reference

The toolkit SHALL provide a structured reference for logging multimodal robotics data with the Rerun SDK. The reference SHALL cover install, session sinks, timelines, entity paths, and archetypes.

#### Scenario: Agent logs a robot episode

- **WHEN** a startup asks to record cameras, lidar, joints, and transforms from a robot run
- **THEN** the agent returns a logging plan with entity paths, a timeline choice, and a sink choice (spawn, file `.rrd`, or network)

#### Scenario: Agent imports an existing recording format

- **WHEN** a startup holds MCAP, LeRobot, URDF, or MJCF data outside Rerun
- **THEN** the agent names the matching importer path and states what the conversion preserves and what it drops

### Requirement: Rerun recording query reference

The toolkit SHALL provide a structured reference for inspecting and querying Rerun recordings. The reference SHALL cover Viewer inspection, dataframe queries, catalog SQL, and the MCP server surfaces.

#### Scenario: Agent answers a cross-recording question

- **WHEN** a startup asks which recordings contain lidar data or asks for a peak metric per run
- **THEN** the agent selects catalog SQL or MCP catalog tools and states the recording IDs behind the answer

#### Scenario: Agent prepares data for training

- **WHEN** a startup needs a time-aligned dataset from multi-rate recordings
- **THEN** the agent specifies timeline alignment and resampling before any metric or export step runs

### Requirement: IsaacLab humanoid training reference

The toolkit SHALL provide a structured reference for training humanoid policies in IsaacLab. The reference SHALL follow the Berkeley Humanoid Lite layout for environments, assets, and scripts.

#### Scenario: Agent plans a humanoid training run

- **WHEN** a startup asks to train a Berkeley Humanoid Lite policy in IsaacLab
- **THEN** the agent returns the extension layout, the URDF and MJCF and USD asset roles, and the `scripts/rsl_rl` entry points

#### Scenario: Agent validates before real deployment

- **WHEN** a trained policy exists and real deployment is proposed
- **THEN** the agent requires sim2sim validation first and marks any run without GPU or dataset access as pending

### Requirement: Humanoid teleoperation reference

The toolkit SHALL provide a structured reference for teleoperated humanoid manipulation. The reference SHALL order connection tests, solver tests, gripper tests, and idle mode before motion.

#### Scenario: Agent prepares a teleoperation session

- **WHEN** a startup asks to teleoperate a humanoid for manipulation data
- **THEN** the agent returns the gate-first sequence and states the hardware preconditions without claiming a session ran

### Requirement: Robotics boards selection reference

The toolkit SHALL provide a structured reference for selecting robot compute boards. The reference SHALL use requirement dimensions and SHALL assert no board ranking or price.

#### Scenario: Agent shortlists boards for a robot

- **WHEN** a startup asks which board should run perception plus motor control
- **THEN** the agent returns a requirement vector, a dimension table, and rejection reasons tied to datasheet evidence

### Requirement: Autonomous robots curriculum reference

The toolkit SHALL provide a structured reference mapping the Introduction to Autonomous Robots chapters to prerequisites and unlocked capabilities. The reference SHALL copy no text, figures, or exercises from the book.

#### Scenario: Agent sequences a robotics curriculum

- **WHEN** a startup asks what to learn before SLAM or before manipulation
- **THEN** the agent returns the chapter order from `book.tex` with prerequisites per chapter and links to the exercising toolkit skills
