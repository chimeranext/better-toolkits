# CCC — Code Comment Convention (Meaningful Non-Obvious)

> Policy and doctrine SSOT for code comments. It distinguishes two roles:
> **generator** (who writes or refactors code) and **auditor** (who reviews
> PRs and code). Both roles apply the same principle. Comments must be
> **meaningful and non-obvious**. They are never redundant.

## Principle

A comment explains the **why** (context, trade-off, constraint). It does not
explain the **how** (the syntax already shows the how). Before you write a
“how” comment, rewrite the code with descriptive variables and modular
functions (self-explanation).

## Generation guideline (agent that writes code)

1. **Self-explanation first.** When a “how” needs explanation, rewrite the
   code with names and structure that make it obvious. Do not comment it.
2. **No redundancy.** Do not generate comments that repeat the syntax
   semantics (example: `// Increment x by 1` next to `x++`).
3. **Mandatory context (“why”).** Use block comments only when:
   - A known dependency bug needs a workaround (state the reason).
   - An abstract business rule is not evident in the data.
   - A performance optimization sacrifices readability (explain the trade-off).

### Standard format

When a comment is strictly necessary:

```text
/**
 * CONTEXT: [Explanation of the business problem or technical limit]
 * MOTIVATION: [Why this non-obvious solution won over the standard one]
 */
```

## Audit criterion (agent that reviews code)

### Critical errors (flag for correction)

- **Mirror comments.** They describe what the next line does (example:
  `// Save to database` plus `db.save(user)`).
- **Dead code.** Commented-out blocks with `//` or `/* */`. Demand deletion.
- **Git histories.** Signatures, dates, or authors (example:
  `// Modified by Juan on 12/05`).

### Correct approval (ignore or validate)

- Physical, infrastructure, or third-party API constraints (example: rate
  limits of an external API).
- Justification of complex algorithms with a theory reference or link.

### Auditor feedback format

- **Line:** [line number]
- **Type:** [Redundant / Missing Context / Dead Code]
- **Reason:** why it breaks the “non-obvious” rule or why it needs the “why”.
- **Refactor suggestion:** [clean code with no comment OR code with the
  corrected comment]

## Application

- **Generator:** Better profile / DeveloperAgent. Apply when you write or
  refactor code.
- **Auditor:** CodeReviewerAgent / PR review. Apply as an audit criterion
  (open an issue on critical errors).
- **CI:** the review pipeline can integrate this convention as an audit.

## References

- Related: **CLG** (Commit Logic Groups). Comments do not replace semantic
  commits.
- PR format: **PRDS**.
