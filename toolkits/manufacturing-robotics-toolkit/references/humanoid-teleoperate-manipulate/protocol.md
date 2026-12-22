# humanoid-teleoperate-manipulate — protocol

## Purpose

Prepare teleoperated manipulation sessions on a humanoid robot.
Demonstrations from teleoperation become training data later.
Checks precede motion at every step. Anomalies stop the session.
This protocol prepares sessions. It runs none here.

## Pending hardware statement

- A real session needs the physical robot and its lowlevel software.
- A real session also needs the teleoperation input device connected.
- This environment has no robot hardware and no input device.
- Session status therefore stays **pending**. No demonstration is claimed.

## Upstream entry points (verified from `scripts/teleop/`)

| Entry point | Role |
|---|---|
| `check_connection.py` | Check the link to the robot before anything moves |
| `test_solver.py` | Check the IK or motion solver standalone |
| `test_gripper.py` | Check gripper actuation standalone |
| `run_idle.py` | Hold the idle pose under operator control |
| `run_teleop.py` | Full teleoperated manipulation session |

Only the upstream `berkeley_humanoid_lite_lowlevel/` folder runs on the robot.
Research-side code stays on the operator workstation.

## Session procedure

1. **Check the connection.** Run `check_connection.py`. Stop on any failure.
2. **Test the solver.** Run `test_solver.py` without commanding motion.
3. **Test the gripper.** Run `test_gripper.py` with the robot supported.
4. **Enter idle mode.** Run `run_idle.py` and check stable pose holding.
5. **Start teleoperation.** Run `run_teleop.py` only after steps 1-4 pass.
6. **Record demonstrations.** Log synchronized streams (see `rerun-log-robotics-data`).
7. **Stop on anomaly.** Any unexpected motion ends the session immediately.

## Safety gates

- No gate may be skipped because a previous session passed.
- The operator keeps a physical stop path within reach at all times.
- Solver failures stop the session. Retries never mask a solver fault.
- Gripper tests happen away from people, cables, and fragile objects.
- Idle pose holding must be stable before teleoperation starts.

## Data contract for demonstrations

1. Each demonstration is one recording with one session identifier.
2. Joint states, images, and gripper commands share one timeline.
3. Failed or aborted takes stay labeled as failed. They never enter training sets silently.
4. The session log records which gates ran and their outcomes.

## Anti-patterns

- **Cold-start teleoperation.** Motion before idle checks endangers hardware.
- **Deleting failed takes.** Biased datasets then train brittle policies.
- **Research code on the robot.** Only the lowlevel folder belongs there.
- **Claiming a session without hardware.** Preparation is not execution.

## References (APA)

- Chi, Y., et al. (2025). *Demonstrating Berkeley Humanoid Lite*. arXiv. https://arxiv.org/abs/2504.17249
- HybridRobotics. (2026). *Berkeley Humanoid Lite: teleop entry points and lowlevel deployment*. https://github.com/HybridRobotics/berkeley-humanoid-lite
