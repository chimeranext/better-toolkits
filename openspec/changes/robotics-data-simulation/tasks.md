# Tasks — robotics-data-simulation

## OpenSpec change

- [x] T1: Write proposal with scope, non-goals, and success criteria
- [x] T2: Write design with one decision per skill and boundaries
- [x] T3: Write delta spec with SHALL requirements and scenarios
- [x] T4: Pass `openspec validate robotics-data-simulation`

## Rerun skills

- [x] T5: Write `rerun-log-robotics-data` SKILL.md and protocol MD
- [x] T6: Write `rerun-query-recordings` SKILL.md and protocol MD

## Humanoid skills

- [x] T7: Write `isaaclab-train-humanoid` SKILL.md and protocol MD
- [x] T8: Write `humanoid-teleoperate-manipulate` SKILL.md and protocol MD

## Reference skills

- [x] T9: Write `robotics-boards-reference` SKILL.md and protocol MD
- [x] T10: Write `autonomous-robots-reference` SKILL.md and protocol MD

## Verification

- [x] T11: Run the skills catalog check. Record the expected drift.
- [x] T12: Run the stale shim check on the claimed paths.
- [x] T13: Write evidence at `evidence/evidence-robotics-data.md`

## Pending items

- [ ] T14: Controller syncs toolkit `package.json` skills catalog after merge
- [ ] T15: Controller bumps marketplace versions for the new skills
- [ ] T16: Run a real IsaacLab training session on a GPU host
- [ ] T17: Run a real teleoperation session on robot hardware
- [x] T18: Pin the Robotics Lab compare URL against a live page
      (2026-12-15: `roboticslab.com/compare` stayed HTTP 404. Replaced with
      verified live references: NVIDIA Jetson specifications comparison and
      micro-ROS supported hardware, both HTTP 200 on 2026-12-15.)
