# QA traceability — four layers (platform standard)

How every **behavior-changing** change (OpenSpec spec delta) maps normative
requirements to automated tests, stage manual QA, and HITL rounds. It does
so **without** Gherkin/Behat/cucumber as the execution SSOT.

> Adapted from platform engineering standards and this monorepo HITL doctrine.
> The execution recipe varies by harness. This document defines the
> **traceability contract**, not the tool.

## When it is mandatory

| Change type | QA section in `tasks.md` | Scenario → verification table |
| --- | --- | --- |
| Living-spec delta (`skip_specs: false`) | **Mandatory** | **Mandatory** — one row per `#### Scenario:` |
| Decision record / infra / docs-only (`skip_specs: true`) | Optional pointer | Not required |
| Hotfix with no spec change | N/A | Use the domain SOP plus existing tests |

Every new change under `openspec/changes/` with a living-spec delta **must**
include the next section in `tasks.md` from **propose** time (`/opsx-propose`).
Do not wait until archive time.

## Four layers (verdict)

| Layer | Role | SSOT | Executor |
| --- | --- | --- | --- |
| **1 — Normative ACs** | SHALL / WHEN / THEN | `specs/<capability>/spec.md` | Engineering review. `openspec validate` |
| **2 — Stage manual QA** | Reproducible checklist on stage | Domain SOP (§7) plus case tool (Kiwi/TM) | Human verifier (QA Lead when the consumer has one) |
| **3 — Automated** | Regression in CI | Satellite `tests/` → JUnit/XML → CI runner | Release/smoke CI |
| **4 — HITL round** | Engineering verification 0→main with evidence | `docs/qa/rounds/<domain>-<date>/round.md` | `/bug-squash <Domain>`. N2 = test or DevTools MCP |

**Not a fifth layer:** `compliance/gherkin/*.feature`. That export is
optional and human-readable for compliance/Kiwi. It never wires to
Behat/cucumber. It never wires to the HITL round either.

## `tasks.md` section (copy into every behavior change)

Place it after the implementation tasks, before the handoff.

```markdown
## QA traceability (four layers)

SSOT: `reference/process/qa-traceability-four-layers.md`

| Layer | Artifact |
| --- | --- |
| 1 — Normative ACs | `specs/<capability>/spec.md` (this change) |
| 2 — Stage manual QA | `<path-to-domain-sop>` §… |
| 3 — Automated | `<satellite>/tests/…` (table below) |
| 4 — HITL round | `docs/qa/rounds/<domain>-<date>/round.md` via `/bug-squash <Domain>` |

### Scenario → verification mapping

| OpenSpec scenario | Automated test | Manual (SOP / Kiwi) | HITL case ID | Storybook (UI only) |
| --- | --- | --- | --- | --- |
| `<spec.md scenario>` | `Class::method` or `(pending N)` | SOP §… bullet | `<DOM>-…` | `Story/name` or — |

Rules:

- One row per spec-delta `#### Scenario:` (use the exact spec scenario title).
- **Automated:** unit tests for domain services. Feature/integration tests for
  HTTP contracts. Browser/WebDriver only when the UI cannot be tested another
  way. **No** one test class per design-system organism.
- **Storybook:** visual template/organism states only. No functional tests.
- **HITL case ID:** stable id used in `round.md` (domain prefix plus number).
  Copy this table into the round **Traceability** section when you run
  `/bug-squash`.
- **Pending:** allowed until the linked `tasks.md` task delivers. Mark `[x]`
  in the row on completion.

### Handoff

- [ ] Manual cases from the SOP
- [ ] `/bug-squash <Domain>` round with the `round.md` traceability copied from this table

Generic tracker handoff (optional QA assignee, evidence on `AC-NN` tick):
[`qa-handoff.md`](qa-handoff.md).
```

## Integration with `/bug-squash`

When you open a round for domain `<Domain>`:

1. Resolve the active OpenSpec change (Linear issue in the epic/issue).
2. Read `tasks.md` → **scenario → verification mapping**. If it is missing,
   open a docs gap. Do not invent cases without updating the change.
3. Copy the table into the `round.md` **Traceability** section (required
   closing section).
4. Derive executable cases from the **HITL case ID** and **Automated test**
   columns. Run the test filter where one exists (N2).
5. Map SOP §7 bullets to manual verification on stage (layer 2). Do not
   duplicate them as Gherkin.

**UI locators (layers 3–4):** Storybook CI uses Testing Library
(`getByRole`, `getByText`). HITL rounds use Chrome DevTools MCP headed plus
`snapshot`/`uid` with the same semantics (role + name + copy). SSOT:
[`make-no-mistakes-toolkit/references/bug-squash/semantic-ui-locator-policy.md`](../../../make-no-mistakes-toolkit/references/bug-squash/semantic-ui-locator-policy.md).
Anti-pattern: [`disconnected-pattern-library-anti-pattern.md`](../../../make-no-mistakes-toolkit/references/bug-squash/disconnected-pattern-library-anti-pattern.md).

## Agent checklist (propose + apply)

- [ ] Behavior change has a `specs/` delta with `#### Scenario:` blocks
- [ ] `tasks.md` includes **QA traceability (four layers)** and the mapping table
- [ ] Domain SOP updated, or a ticket opened for the §7 checklist when user-facing
- [ ] Named tests in the table land in the app PR (or `(pending)` with a task id)
- [ ] No new `compliance/gherkin/*.feature` except an explicit compliance export (no CI). No Behat/cucumber runners
