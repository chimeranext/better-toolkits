# verification-status — protocol

Dated, queryable record of what has been verified for each skill, and what
cannot be verified from this machine.

## Why

Two questions had no single answer:

- Which skills cannot be tested from Linux?
- Which skills lack a smoke test or a `/dogfood` run?

The registry answers both. The protocol tags are the visible marker; the
registry is the SSOT.

## Files

| Path | Role |
| --- | --- |
| `shared/references/verification-status/registry.yaml` | the records |
| `shared/references/verification-status/unknown-baseline.txt` | shrink-only count of unrecorded skills |
| `shared/references/verification-status/scripts/check_verification_status.py` | validator + query lists |
| `shared/references/verification-status/scripts/test_check_verification_status.py` | tests |

## Record fields

```yaml
- skill: altium-design-board
  toolkit: manufacturing-robotics-toolkit
  state: host-blocked
  host: windows-native
  reachable_from_linux: false
  data-last-checked: 2026-12-22   # last review of THIS record
  smoke-last-ran: null           # never write a date you did not observe
  smoke-result: never
  dogfood-last-ran: null
  dogfood-result: never
  evidence: null
```

`state` is one of: `verified`, `smoke-pending`, `host-blocked`,
`cred-blocked`, `data-blocked`, `gui-blocked`, `unknown`.
`host` is one of: `linux-native`, `windows-native`, `macos-native`,
`cross-platform`, `remote-service`, `n/a`.

## Rules

1. Update `data-last-checked` whenever you touch a record, even to say
   "nothing changed".
2. Write `smoke-last-ran` / `dogfood-last-ran` only after the run, and set the
   matching result in the same edit.
3. `state: verified` needs a passing dogfood date. The checker enforces it.
4. Never lower the baseline. Record the skill instead.
5. A skill with no record is `unrecorded`. The count must not grow.
6. A name cataloged by more than one unit gets one record that covers every
   copy. The checker prints `duplicate-names` with the units, so the collapse
   is visible. When the copies differ (measured 2026-12-22:
   `landing-page-design` has two different shims), record the most
   constrained state and name the units in the record.

## Tag vocabulary (protocol header, applied incrementally)

`Tags: [CADOP] [PCB] [HOST-WIN] [SMOKE-PENDING]`

| Tag | Meaning |
| --- | --- |
| `[HOST-LINUX]` `[HOST-WIN]` `[HOST-MAC]` | where the real tool runs |
| `[HOST-REMOTE]` | reached over MCP/network from another host |
| `[GUI-ONLY]` | screenshots only ([L3]) |
| `[CRED-BLOCKED]` | needs a paid account or API key |
| `[DATA-BLOCKED]` | needs real customer data |
| `[SMOKE-PENDING]` | smoke checklist not executed |
| `[DOGFOOD-PENDING]` | no `/dogfood` evidence |

Do not put these in the `SKILL.md` frontmatter: SSS keeps the shim to `name`
and `description`.

## Usage

```bash
python3 shared/references/verification-status/scripts/check_verification_status.py
```

Exit 0 when the records are valid and the unrecorded count is at or below the
baseline. It prints the `host-blocked`, `smoke-pending`, and `dogfood-pending`
lists.
