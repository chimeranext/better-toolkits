# QA handoff (generic)

Portable contract for handing a tracker issue to human verification after
engineering review. Consumer overlays fill assignee, label, and stage digest.
This file does not name a person, a ready-label, or a product repo.

SSOT companion: [BIB](bilingual-issue-brief.md), [QT4L](qa-traceability-four-layers.md),
RTRM [`ready-to-review-mergeable/protocol.md`](../../../toolkits/make-no-mistakes-toolkit/references/ready-to-review-mergeable/protocol.md).

## Sequence

```text
In Progress
  → /ready-to-review-mergeable
In Review          engineering handoff; PR ready; AC-NN with observable Then
  → human verifies (named QA owner if config has one; otherwise HITL names the verifier)
  → each AC-NN [x] only after [FIX-EVIDENCE] AC-NN + artifact
Done               after the human pass; a separate tracker state
Fail               back to In Progress; evidence and repro stay on the issue
```

RTRM exits at **In Review**. It does not reassign a QA owner. QA handoff is the
next step and stays on **In Review**.

## Always required

1. Every in-scope AC is `- AC-NN [ ]` or `- AC-NN [x]` (bullet, id, checkbox).
2. Every AC has an observable Then / Entonces, or an EARS shall / debe.
3. Ticking `[x]` requires a tracker comment that already contains
   `[FIX-EVIDENCE]`, that same `AC-NN` id, and an artifact (URL, image, upload,
   or cited attachment).
4. One criterion per update.
5. **Done** stays a later state and still needs in-scope AC checked.

## Optional consumer config

Read `qaHandoff` in `make-no-mistakes.config.json`. Empty values mean skip.

| Key | Empty means |
| --- | --- |
| `qaHandoff.assigneeId` | Do not reassign. HITL names the human verifier |
| `qaHandoff.readyLabel` | No queue label |
| `qaHandoff.env.productRepo` / `ref` | No stage-digest gate |
| `qaHandoff.env.name` | The AC Then names the environment |

A team with no QA lead still hands off: **In Review** + identified AC + evidence
on tick. A team with a QA lead sets `assigneeId`. A team with a stage digest
sets `env`.

## Defaults

```json
"qaHandoff": {
  "enabled": true,
  "acIdWidth": 2,
  "requireHumanReproducibleAc": true,
  "tickRequiresEvidence": true,
  "evidenceTag": "[FIX-EVIDENCE]",
  "assigneeId": null,
  "readyLabel": null,
  "env": { "name": null, "productRepo": null, "ref": null }
}
```
