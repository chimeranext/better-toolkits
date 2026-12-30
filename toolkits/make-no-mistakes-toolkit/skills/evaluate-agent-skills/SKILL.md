---
name: evaluate-agent-skills
description: >-
  Scan or evaluate AI agent skills with NVIDIA SkillSpector (security) and
  SkillEvaluator (quality/validate). Auto-installs peer CLIs via uv unless
  --no-install. Use when the user asks to scan a skill, evaluate SKILL.md
  packages, run skillspector, check skill safety before install/publish, or
  /evaluate-agent-skills. Not for ordinary code PR review.
---

# evaluate-agent-skills

Read and follow [`references/evaluate-agent-skills/protocol.md`](../../references/evaluate-agent-skills/protocol.md) (protocol SSOT). Scope: Prefer `scripts/evaluate-agent-skills.sh` — it installs missing peers with `uv` unless `--no-install`.
