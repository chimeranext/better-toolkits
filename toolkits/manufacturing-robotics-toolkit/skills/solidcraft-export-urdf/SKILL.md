---
name: solidcraft-export-urdf
description: >
  Operate SolidCraft (external solidcraft-cli binary / MCP) to export a jointed
  assembly as URDF for ROS, Gazebo, Isaac Sim, PyBullet or MuJoCo: link meshes,
  mass and inertia, joint limits and dynamics, mesh placement and warnings.
  Use when the user asks to export URDF or a robot description from SolidCraft.
---

# SolidCraft Export URDF Skill

Read and follow [`references/solidcraft-export-urdf/protocol.md`](../../references/solidcraft-export-urdf/protocol.md) (protocol SSOT). Scope: operate the external `solidcraft-cli` (CLI scripts or MCP server) to export the whole assembly as URDF with its STL link meshes, then verify the XML, the meshes and the joint limits. This skill vendors no SolidCraft code; upstream docs are cited by path in the protocol.
