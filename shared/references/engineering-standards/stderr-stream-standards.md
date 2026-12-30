# StS — Stderr/Stream Standards (doctrine)

> Policy and doctrine SSOT for stream (stdout/stderr) handling in agents
> and scripts. This file is the doctrinal source. `shared/hooks/stderr/README.md`
> and `docs/opencode-stderr.md` reference it. They do not replace it.

## Doctrine

1. **No stream goes to null.** Redirections that discard stderr or stdout
   to a null device are **prohibited**. A discarded stream is a lost signal.
2. **Always preserve stderr.** A command can write to stderr and still exit
   0. It can hide an error or a warning that way. Never silence it.
3. **Redirecting stderr to a separate file is prohibited.** A separate error
   file gets lost in audits. Fold stderr into the **same sink** as stdout:
   - `> out.log 2>&1` (combined into one file)
   - `2>&1 | tee run.log` (combined via tee)
4. **Capture instead of discard.** Use `out=$(cmd)` to capture when only the
   exit code matters.
5. **The guard is the source of truth.** The detector (`detect.py`) blocks
   the prohibited forms. This doctrine describes the rule. It does not
   contradict the detector.

## Rationale (why)

- A suppressed signal (stderr to null, swallowed error, arbitrary sleep)
  turns a failure into a false pass.
- Nobody reviews a separate error file in audits. Folding stderr into the
  same log guarantees it appears next to the output.

## Application

- **Agents** (Claude/OpenCode/Cursor): hook adapters block the prohibited
  patterns in shell commands.
- **Scripts** shipped by toolkits: use only the allowed forms.
- **CI/audits**: `detect.py` is the enforcement. This doctrine is the policy.

## References

- Implementation: `shared/hooks/stderr/detect.py` plus adapters.
- Hook technical README: `shared/hooks/stderr/README.md`.
- OpenCode integration: `docs/opencode-stderr.md`.
- Related discipline (agent-side, not part of StS): **No-Workarounds** from
  the Better profile. It motivates StS but lives apart.
