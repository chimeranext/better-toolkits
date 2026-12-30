# isaaclab-train-humanoid — protocol

## Purpose

Train humanoid policies in IsaacLab on the Berkeley Humanoid Lite layout.
Environments, robot descriptions, and training entry points stay separated.
Sim2sim validation gates every step toward the real robot.
This protocol plans and reviews runs. It executes none here.

## Pending hardware statement

- A real run needs a GPU host with Isaac Sim and Isaac Lab installed.
- A real run also needs the upstream repository cloned locally.
- This environment has no GPU and no dataset checkout.
- Training status therefore stays **pending**. No result is claimed.

## Upstream layout (verified from the repository README)

| Path | Role |
|---|---|
| `source/berkeley_humanoid_lite/` | IsaacLab environment and task definitions |
| `source/berkeley_humanoid_lite_assets/` | URDF, MJCF, and USD robot descriptions |
| `source/berkeley_humanoid_lite_lowlevel/` | Code that runs on the real robot |
| `scripts/rsl_rl/` | Training entry points (`train.py`, `play.py`, `cli_args.py`) |
| `scripts/sim2sim/` | Sim-to-sim validation (`play_mujoco.py`) |
| `scripts/sim2real/` | Sim-to-real deployment entry points |
| `configs/` | Run configuration |
| `checkpoints/` | Trained policy artifacts |

Rules from the same README:

- Each submodule follows the IsaacLab extension convention.
- Commands run from the repository root, with few named exceptions.
- Python 3.11 is the stated baseline.
- CAD export scripts turn the Onshape project into URDF, MJCF, and USD.

## Procedure

1. **Clone and pin.** Record the upstream commit before any change.
2. **Install the extensions.** Follow the upstream documentation setup order.
3. **Verify the asset.** Verify URDF, MJCF, and USD describe the same robot.
4. **List environments.** Run the upstream environment listing entry point.
5. **Configure the run.** Put hyperparameters and seeds under `configs/`.
6. **Train with `scripts/rsl_rl/train.py`.** Log seed, config, and commit hash.
7. **Evaluate with `scripts/rsl_rl/play.py`.** Keep evaluation episodes separate from training.
8. **Verify sim2sim.** Run `scripts/sim2sim/play_mujoco.py` on the checkpoint.
9. **Gate sim2real.** Deployment needs a passing sim2sim result and a hardware owner.

## Asset consistency verification

- Joint names and order must match across URDF, MJCF, and USD.
- Actuator limits must match across every description format.
- Mesh paths must resolve inside the assets extension.
- A mismatch here invalidates training silently. Verify before step 6.

## Checkpoint contract

Each checkpoint record states:

1. Upstream commit hash and local diff summary.
2. Config path and seed.
3. Training script entry point and IsaacLab versions.
4. Evaluation result from `play.py`.
5. Sim2sim result, or an explicit pending marker.

## Anti-patterns

- **Training from an unpinned clone.** Results then cannot be reproduced.
- **Skipping sim2sim.** Isaac-to-MuJoCo transfer gaps stay invisible until hardware.
- **Deploying the full research tree.** Only the lowlevel folder belongs on the robot.
- **Claiming a run without a GPU.** Sessions here plan runs. They never fake them.

## References (APA)

- Chi, Y., Liao, Q., Long, J., Huang, X., Shao, S., Nikolic, B., Li, Z., & Sreenath, K. (2025). *Demonstrating Berkeley Humanoid Lite: An open-source, accessible, and customizable 3D-printed humanoid robot*. arXiv. https://arxiv.org/abs/2504.17249
- HybridRobotics. (2026). *Berkeley Humanoid Lite repository and README*. https://github.com/HybridRobotics/berkeley-humanoid-lite
- NVIDIA. (2026). *Isaac Lab documentation*. https://isaac-sim.github.io/IsaacLab/
