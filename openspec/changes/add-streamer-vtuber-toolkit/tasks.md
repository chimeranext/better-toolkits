# Tasks

## 1. OpenSpec change (first)

- [x] 1.1 Write `proposal.md`, `design.md`, and this `tasks.md`
- [x] 1.2 Write `specs/streamer-vtuber-toolkit/spec.md` (delta spec)

## 2. Toolkit identity and catalog

- [x] 2.1 Write `toolkits/streamer-vtuber-toolkit/.claude-plugin/plugin.json` (0.1.0)
- [x] 2.2 Write `toolkits/streamer-vtuber-toolkit/package.json` (name `@chimeranext/streamer-vtuber-toolkit`, `skills` catalog with the five names)
- [x] 2.3 Write `toolkits/streamer-vtuber-toolkit/README.md` (scope, `[CON]` boundary, SMIX commercial-reference note, layout)

## 3. The five skills (SSS: shim + protocol)

- [x] 3.1 `live2d-rig-from-image`: shim + protocol (adapt, MIT attribution)
- [x] 3.2 `live2d-manage-models`: shim + protocol (HKUDS harness, 42 commands)
- [x] 3.3 `obs-design-scenes`: shim + protocol (agentic-obs via MCP, no vendored server)
- [x] 3.4 `livestream-plan-stage`: shim + protocol (STAGE frame; human-native broadcast declared)
- [x] 3.5 `vtuber-produce-shows`: shim + protocol (own frame; article not copied)

## 4. Verify, evidence, commit

- [x] 4.1 Run catalog check, SSS shim check, and skill frontmatter validation; record results in evidence
- [x] 4.2 Run `openspec validate add-streamer-vtuber-toolkit`; record result in evidence
- [x] 4.3 Write `evidence/evidence-streamer-vtuber.md` (files changed, commands with exit/results, pending verification declared, uncertainties)
- [ ] 4.4 Smoke the real tools (Live2D `.moc3` load, OBS MCP control, local test recording) — pending; belongs to Fase 4 follow-up changes, not this scaffold
- [ ] 4.5 Controller integration: root `marketplace.json` entry, push, PR, dogfood, HITL merge (not done by this worker)
