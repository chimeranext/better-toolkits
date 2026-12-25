# autonomous-robots-reference — protocol

## Purpose

Map the chapters of *Introduction to Autonomous Robots* to a study order.
Each chapter lists prerequisites and the capability it unlocks.
Toolkit skills then exercise the capabilities in simulation and on data.
This protocol summarizes structure only. It copies no book content.

## License guardrail

- The book is CC BY-NC-ND per the subordinate contract.
- ND terms forbid derivative distributions of the book text.
- This protocol therefore uses chapter titles, order, and original summaries.
- No paragraphs, figures, exercises, or translations enter this toolkit.
- Study the book itself from the upstream repository for full content.

## Chapter map (order from upstream `book.tex`)

| # | Chapter (source file) | Prerequisites | Capability unlocked | Exercised by |
|---|---|---|---|---|
| 1 | Introduction (`introduction.tex`) | None | Framing: autonomy, embodiment, trade-offs | `autonomous-robots-reference` |
| 2 | Locomotion, manipulation and their representations (`locomotion.tex`) | 1 | Wheels, legs, and manipulation representations | `humanoid-teleoperate-manipulate` |
| 3 | Kinematics (`kinematics.tex` + `kinematics-*.tex` sections) | 1, support | Frames, forward/inverse kinematics, differential kinematics | `isaaclab-train-humanoid`, `rerun-log-robotics-data` |
| 4 | Forces (`forces.tex`) | 3 | Dynamics intuition behind simulation fidelity | `isaaclab-train-humanoid` |
| 5 | Grasping (`grasping.tex`) | 2, 3 | Grasp selection and contact reasoning | `humanoid-teleoperate-manipulate` |
| 6 | Actuators (`actuators.tex`) | 4 | Motor and gearbox selection reasoning | `robotics-boards-reference` |
| 7 | Sensors (`sensors.tex`) | 1 | Sensor choice, noise, and limits | `rerun-log-robotics-data` |
| 8 | Vision (`vision.tex`) | 7 | Camera models and image interpretation | `rerun-log-robotics-data` |
| 9 | Feature extraction (`features.tex`) | 8 | Features that downstream algorithms consume | `rerun-query-recordings` |
| 10 | Artificial Neural Networks (`deeplearning.tex`) | 9, support | Learned perception and control components | `isaaclab-train-humanoid` |
| 11 | Task execution (`taskexecution.tex`) | 5, 10 | Executing task plans on the real system | `humanoid-teleoperate-manipulate` |
| 12 | Mapping (`mapping.tex`) | 7, 9 | Building maps from sensor data | `rerun-log-robotics-data` |
| 13 | Path Planning (`pathplanning.tex`) | 12 | Routes through known or sensed space | `isaaclab-train-humanoid` |
| 14 | Manipulation (`manipulation.tex`) | 2, 3, 5 | Coordinated manipulator control | `humanoid-teleoperate-manipulate` |
| 15 | Uncertainty and Error Propagation (`errorpropagation.tex`) | Support | Honest error budgets for every estimate | `rerun-query-recordings` |
| 16 | Localization (`localization.tex`) | 12, 15 | Pose estimation in a known map | `isaaclab-train-humanoid` |
| 17 | Simultaneous Localization and Mapping (`SLAM.tex`) | 12, 16 | Mapping and localization without a prior map | `isaaclab-train-humanoid` |
| S1 | Trigonometry (`trigonometry.tex`) | None | Support math for kinematics and frames | Chapters 3, 8 |
| S2 | Linear Algebra (`linearalgebra.tex`) | None | Support math for transforms and learning | Chapters 3, 10 |
| S3 | Statistics (`statistics.tex`) | None | Support math for uncertainty and sensing | Chapters 7, 15 |
| S4 | Backpropagation (`backpropagation.tex`) | S2, 10 | Training mechanics behind neural components | `isaaclab-train-humanoid` |
| M1 | How to write a research paper (`paperwriting.tex`) | Any | Scientific communication of robotics work | Meta |
| M2 | Sample curricula (`samplecurricula.tex`) | Any | Course sequencing examples | Meta |

## Sequencing rules

1. Support chapters (S1-S3) run alongside the first chapter that needs them.
2. Kinematics (3) precedes forces, grasping, and every simulation skill.
3. Sensors (7) precedes logging design. Logging without sensor limits invents precision.
4. Mapping, localization, and SLAM (12, 16, 17) form one chain. Do not reorder.
5. Manipulation (14) needs grasping (5) plus kinematics (3) plus locomotion (2).
6. Neural networks (10) need vision (8) first. Backpropagation (S4) joins them.

## Output contract

1. The target capability stated in one sentence.
2. The chapter chain from prerequisites to that capability.
3. The toolkit skill that exercises the capability.
4. Support chapters inserted where the chain first needs the math.

## Anti-patterns

- **SLAM before localization and mapping.** The chain exists for a reason.
- **Learning before vision.** Neural perception needs camera models first.
- **Copying book text into notes.** ND terms forbid derivative text distribution.
- **Study without exercise.** Each row names the skill that practices it.

## References (APA)

- *Introduction to Autonomous Robots* (open book, CC BY-NC-ND per contract). Upstream sources: https://github.com/Introduction-to-Autonomous-Robots/Introduction-to-Autonomous-Robots
- Upstream project. (2026). *Chapter sources under `chapters/` and order under `book.tex`*. https://github.com/Introduction-to-Autonomous-Robots/Introduction-to-Autonomous-Robots/tree/master/chapters
