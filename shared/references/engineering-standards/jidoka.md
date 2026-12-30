# Jidoka — Stop-on-Anomaly (doctrine)

> Policy and doctrine SSOT for the **Jidoka** discipline (stop on anomaly).
> This doctrine is for agents and engineering work. It stays separate from
> StS (streams) and from No-Workarounds (supplement). It lives here as an
> engineering standard.

## Doctrine

1. **Stop on any anomaly.** When a verification fails, stop the execution.
   When an unexpected signal appears, stop the execution. Never continue
   “to see if the rest works”.
2. **Record the anomaly before you continue.** Record the anomaly, its
   **boundary**, and a **root-cause hypothesis**.
3. **Do not mask.** Do not “fix” a failure by silencing it. Fix the source.
4. **A gate result is binary.** If a Jidoka gate fails, the work stops. The
   gate stays closed until someone resolves the cause. Nobody skips the gate.

## Rationale (why)

- Work that continues after an undiagnosed failure builds on a broken base.
  That work makes audit impossible.
- A recorded boundary and root cause make the interruption recoverable.

## Application

- **Agents** (Claude/OpenCode/Cursor): Better profile. Stop on anomaly.
  Record. Do not “see if the rest works”.
- **`/dogfood`**: Jidoka gates stop the run on anomaly, stderr, or no output.
- **Verification**: each assertion and check runs under Jidoka.

## References

- Gate in `shared/hooks/dogfood/dogfood-run.sh`.
- Related discipline (implementation): **No-Workarounds**. A suppressed
  signal is a failure.
- Sibling standard: **StS** (streams). Suppressed streams trigger Jidoka.
