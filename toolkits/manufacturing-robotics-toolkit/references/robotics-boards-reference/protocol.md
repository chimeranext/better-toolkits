# robotics-boards-reference — protocol

## Purpose

Select robot compute boards by requirement dimensions and evidence.
The requirement vector comes first. Candidate boards come second.
Rejections carry reasons tied to published specifications.
This reference asserts no ranking, price, or vendor recommendation.

## Pending verification statement

- The Robotics Lab compare surface named in the contract was not pinned here.
- Probes of `roboticslab.com/compare` returned 404 in this environment.
- Selection work must check that page again and vendor datasheets at use time.
- Until then, treat every board class below as a dimension checklist only.

## Step 1 — Write the requirement vector

| Dimension | Question to answer |
|---|---|
| Role | Main computer, real-time controller, motor driver, or sensor hub? |
| Compute | Which perception or planning workload must run onboard? |
| Real-time | Which loops need deterministic timing, and at what rate? |
| Interfaces | Which buses exist: CAN, RS-485, Ethernet, USB, GPIO, PWM, I2C, SPI? |
| Software | Does ROS 2, Micro-ROS, or a vendor SDK run on this board today? |
| Power | What input range and budget does the robot power system allow? |
| Environment | What temperature, vibration, and enclosure limits apply? |
| Safety | Which stops, watchdogs, and fail-safe outputs does the board provide? |
| Supply | Can the board be bought, documented, and replaced for years? |

## Step 2 — Assign boards to roles

Robots usually split roles across more than one board class:

| Role | Typical class | Deciding dimensions |
|---|---|---|
| Main computer | Single-board computer or module | Compute, camera and network interfaces, ROS 2 support |
| Real-time controller | Microcontroller board | Loop determinism, PWM and encoder capture, fieldbus support |
| Motor power stage | Driver board | Current rating, thermal limits, control interface |
| Sensor hub | Small microcontroller | Bus count, sampling rate, synchronization inputs |

A single-board design must justify merging roles. Merged roles couple failure domains.

## Step 3 — Check candidates against evidence

1. Open the vendor datasheet. Record revision and date.
2. Check interface counts from the datasheet, not from marketing pages.
3. Check software support from release notes or a maintained repository.
4. Cross-check the Robotics Lab compare surface at selection time.
5. Record one rejection reason per rejected candidate.

## Step 4 — Decide and document

The decision record states:

1. Role assignment per board.
2. Requirement vector values used for the decision.
3. Datasheet evidence links per candidate.
4. Rejection reasons for every non-selected candidate.
5. Open risks: supply, thermal headroom, software maintenance.

## Anti-patterns

- **Ranking first.** A ranked list hides which requirement actually decided.
- **Marketing-page specs.** Datasheet values govern interface and power claims.
- **One board for every role.** Compute boards rarely close motor loops safely.
- **Price without date.** Prices age fast. Date every figure or omit it.

## References (APA)

- Robotics Lab. (2026). *Board comparison surface (check current URL at selection time)*. Referenced by the robotics-data contract, section on boards.
- ROS 2 Documentation. (2026). *Micro-ROS and real-time controller guidance*. https://docs.ros.org/
