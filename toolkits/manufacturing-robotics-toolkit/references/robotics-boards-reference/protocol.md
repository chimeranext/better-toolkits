# robotics-boards-reference — protocol

## Purpose

Select robot compute boards by requirement dimensions and evidence.
The requirement vector comes first. Candidate boards come second.
Rejections carry reasons tied to published specifications.
This reference asserts no ranking, price, or vendor recommendation.

## Verified reference sources (checked 2026-12-15)

- The former Robotics Lab compare URL (`roboticslab.com/compare`) returned
  HTTP 404 on 2026-12-15. Remove it from selection records.
- NVIDIA Jetson specifications comparison:
  https://www.nvidia.com/en-us/autonomous-machines/embedded-systems/
  (HTTP 200 on 2026-12-15). Use the compare table for main-computer module
  and developer-kit dimensions. Read the row label first: module dimensions
  differ from developer-kit or carrier-board dimensions. Check footnotes for
  shared UPHY lanes, memory or interface limits, and carrier-board limits.
- NVIDIA Jetson Software Documentation:
  https://docs.nvidia.com/jetson/index.html
  (HTTP 200 on 2026-12-15). Use it to find JetPack and Jetson Linux release
  notes before you claim software support.
- micro-ROS supported hardware:
  https://micro.vulcanexus.org/docs/overview/hardware/
  (HTTP 200 on 2026-12-15). The former `micro.ros.org` site moved to this
  domain. Use the page for real-time controller and sensor-hub dimensions:
  MCU core and clock, RAM, flash, peripherals, RTOS support, transport, and
  official or community support status. Check the `micro_ros_setup` repository
  for current board support.

Selection work must check these live pages and the vendor datasheet at use
time. Record the access date with every claim. Do not rank boards or copy
prices from a vendor page.

## Step 1 — Write the requirement vector

| Dimension | Question to answer |
|---|---|
| Role | Main computer, real-time controller, motor driver, or sensor hub? |
| Form factor | Which module or board footprint, mounting, connector set, and mechanical envelope fit? Is the size for a module or for a developer kit with carrier board and thermal solution? |
| Compute | Which perception or planning workload must run onboard, and in which published metric unit: TOPS, TFLOPS, sparse or dense? |
| Real-time | Which loops need deterministic timing, at what rate, and which MCU core, RAM, flash, RTOS, and transport meet that rate? |
| Interfaces | Which buses exist: CAN, RS-485, Ethernet, USB, GPIO, PWM, I2C, SPI? Which lanes or pins share functions, and which limits come from the carrier board? |
| Software | Does ROS 2, micro-ROS, or a vendor SDK run on this board today? Is support official, community, or a maintained release? |
| Power | What input range and budget does the robot power system allow, and which power profile or mode applies? |
| Environment | What temperature, vibration, and enclosure limits apply? |
| Safety | Which stops, watchdogs, and fail-safe outputs does the board provide? |
| Supply | Can the board be bought, documented, and replaced for years? What is the published lifecycle or support window? |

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
2. Record the exact variant: module, developer kit, or carrier board. Mechanical
   dimensions, power values, and interface counts can change by variant.
3. Check interface counts from the datasheet, not from marketing pages. Check
   shared lanes, multiplexed pins, and carrier-board limits.
4. Check software support from release notes or a maintained repository. For
   MCU boards, check official or community status in the micro-ROS supported
   hardware page and the `micro_ros_setup` repository.
5. Cross-check the live reference pages in this protocol at selection time.
   Check HTTP 200 and record the access date.
6. Record one rejection reason per rejected candidate.

## Step 4 — Decide and document

The decision record states:

1. Role assignment per board.
2. Requirement vector values used for the decision.
3. Datasheet evidence links per candidate, with revision or date.
4. Access date and result for each reference source used.
5. Rejection reasons for every non-selected candidate.
6. Open risks: supply, thermal headroom, software maintenance.

## Anti-patterns

- **Ranking first.** A ranked list hides which requirement actually decided.
- **Marketing-page specs.** Datasheet values govern interface and power claims.
- **One board for every role.** Compute boards rarely close motor loops safely.
- **Price without date.** Prices age fast. Date every figure or omit it.

## References (APA)

- micro-ROS. (2026). *Supported hardware*. Retrieved December 15, 2026, from https://micro.vulcanexus.org/docs/overview/hardware/
- NVIDIA. (2026). *NVIDIA Jetson for next-generation robotics* [Specifications comparison]. Retrieved December 15, 2026, from https://www.nvidia.com/en-us/autonomous-machines/embedded-systems/
- NVIDIA. (2026). *Jetson software documentation*. Retrieved December 15, 2026, from https://docs.nvidia.com/jetson/index.html
