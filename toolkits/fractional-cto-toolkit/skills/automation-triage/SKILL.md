---
name: automation-triage
description: >
  Decides, step by step, how a process should run: human, RPA (robotic process automation),
  AI agent, or a hybrid. Use this skill when the user mentions "should we automate this",
  "RPA vs AI", "what can a bot do vs a person", "automation strategy", "can AI do this step",
  "attended vs unattended", "where do we add AI", "automate our workflow", or any situation where a
  fractional CTO needs to advise on the execution model of a captured process. Sits in the middle of
  the process-engineering pipeline: it reads a capture from /process-standardization and produces the
  per-step verdict that parameterizes the SOP written by /sop-authoring.
  NOT for evaluating takeover risk (that is /takeover-assessment) nor for writing the SOP document
  (that is /sop-authoring).
---

# Automation Triage

Read and follow [`references/automation-triage/protocol.md`](../../references/automation-triage/protocol.md) (protocol SSOT). Scope: Takes a captured process and routes each step to the right execution model — keeping humans where judgment matters, handing rule-based drudgery to RPA, and...
