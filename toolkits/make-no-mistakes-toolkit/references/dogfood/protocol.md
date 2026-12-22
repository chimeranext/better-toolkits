# /dogfood — Protocol SSOT

Conceptual slash command (`/dogfood`): practice of using your own product internally before launching (`eating your own dog food`). Not a file-based restriction-check script, not a `BLOCKED (§5 NEVER merge)` gate, not a static verification file.

References: https://bubble.io/blog/dogfooding-startup-tech/ · https://blog.jetbrains.com/life-at-jetbrains/2026/05/dogfooding-at-jetbrains/ · https://testomat.io/blog/what-is-dogfooding-a-complete-guide/

---

## Purpose

Check that the product the developer is currently working on works with **real configuration values** — not placeholders (`REPLACE_WITH_*`), not dummy defaults, not `exit 0` with empty output.

> **"Real configuration values"** = the actual values the product needs to operate against a real system. These values include authentication credentials when the product authenticates. They also include endpoints, resource IDs, scopes, tenants, regions, and env config. The test is "does it respond actively", not "do I hold a credential".

---

## Precondition — real configuration values required (generic pattern)

A component-specific environment file must exist locally with real configuration values collected via `/secret-input` — never in the repo. Scope or permission selection must be opt-in (not hardcoded). See separate instance docs for concrete form fields, checklist, or env format.

---

## Scope selection (component-specific opt-in)

Select scopes or permissions via checklist. Write the results to the environment file. See instance docs for checklist format.

---

## Check the product works

Check that the product the developer is currently working on loads and connects with real configuration values. Check through the harness, native command, or the appropriate mechanism for the product type. The result must show active functionality — not a silent empty exit (`exit 0` with no output).

Dogfooding confirms **live behavior** against a real system. Bootstrap steps that start local processes or browser automation are part of the verification — they are not optional hygiene you can skip, duplicate, or bypass.

---

## E2E bootstrap and local process hygiene

When `/dogfood` (or a dogfood step) must reach a running app, dev server, API, or headed browser, the agent **SHALL** treat bootstrap as a single-instance, resource-aware gate **before** any `When` exercise. This section does not replace stack-specific E2E runners; it binds dogfood bootstrap to Jidoka and No-Workarounds (no duplicate servers, no RAM thrash, no parallel browser stacks).

### Inventory before start (mandatory)

Before starting or restarting any local process or browser automation session, the agent **SHALL**:

1. **Memory and swap** — read host pressure (`free` or equivalent). If swap is nearly full, available RAM is critically low, or the human reports freezes / RSS thrash, **abort** dogfood bootstrap until pressure eases or orphans are reaped (see below). Starting another dev server under pressure is a protocol violation.
2. **Listening ports** — identify whether the target port(s) for the product under test are already in use (e.g. `:9000` Medusa, `:5173` Vite, `:8082` Expo web, storefront ports). Record what holds each port.
3. **Process inventory** — list candidate duplicates: second `medusa develop`, raw `vite`/`pnpm dev` when a singleton wrapper exists, duplicate `cursor-agent … worker start` under the same org roots, stale Playwright/Chromium profiles, or a second headed browser MCP stack for the same URL.

Evidence for the inventory **SHALL** be observable (command output captured per StS), not assumed from CWD alone (LTGT).

### Reuse healthy instances (no duplicate servers)

The agent **SHALL**:

- **Reuse** an existing local instance when health checks pass (HTTP 200/ready endpoint, expected banner in logs, or the org-documented health probe). Dogfood's `When` step attaches to that instance; it does not spawn a parallel one.
- **Never** start a second Medusa, Vite, Next dev server, Expo dev server, or equivalent for the same product/port when one healthy instance already serves the exercise path.
- **Never** bypass an org **singleton** or guarded start script (example: Medusa only via `pnpm backend:dev` → `scripts/backend-dev-singleton.sh` with flock + health gate). Raw `medusa develop`, `nohup`, or a duplicate `pnpm dev` in another worktree when the singleton is the SSOT path **SHALL** be treated as a protocol violation — fix bootstrap, then continue dogfood.
- **Restart** only when the existing instance is unhealthy **and** the restart plan includes stopping the stale process first (no overlap window with two listeners on the same port).

### One browser automation stack

For headed or MCP-driven UI dogfood, the agent **SHALL** use **one** browser automation stack per verification run (e.g. Cursor IDE browser MCP **or** Playwright MCP **or** Chrome DevTools MCP — not multiple concurrently for the same scenario). Switching stacks mid-run without closing the prior session is a protocol violation. Prefer the stack the repo or org documents; do not open a second Chromium for the same base URL.

### Orphans, duplicates, and abort conditions

The agent **SHALL**:

- **Reap** duplicate/stale processes it owns per org rules (e.g. older `cursor-agent` workers overlapping the workspace, orphaned dev servers from prior agent turns) **before** starting new ones, when safe to do so without killing the current session worker.
- **Stop** dogfood bootstrap (Jidoka) when inventory shows unexplainable duplicates, port conflicts that cannot be resolved without user confirmation, or memory/swap pressure — report boundary, observed processes/ports, and hypothesis; do not "try another start" to see if it works.
- Treat **bypass** (skipping inventory), **duplicate start** (second server/browser for the same role), or **singleton bypass** as **failed** dogfood — equivalent to No-Workarounds: the verification does not pass until bootstrap complies.

### Relation to other SSOT

- Stack runners, Playwright golden rules, and BDD gates: `assurance-toolkit/references/testing/e2e-protocol.md` and per-runner protocols.
- Stderr and log capture: StS (`shared/references/engineering-standards/stderr-stream-standards.md`).
- Worktree and build-artifact parity: WTD/BGI — do not `pnpm install` a full duplicate tree in every worktree when symlink policy applies; that is not a substitute for singleton server policy.

---

## Browser evidence (UI dogfood)

Use one browser automation stack per run: the `devtools-e2e-browser` MCP
through `/devtools-e2e-browser`. Do not open a second Chromium for the same
base URL. Do not run a Playwright MCP or a Chrome DevTools MCP at the same time
for the same scenario.

The stack is headed-only. Headless Chrome is terminally prohibited, with no
environment, flag, or User-Agent bypass. The browser must always be visible.

Every browser step SHALL enable the Network domain over CDP and write a HAR.
The MCP does this automatically. A caller cannot disable it. The default path
is `$XDG_STATE_HOME/devtools-e2e/har/`. Override it with
`DEVTOOLS_E2E_HAR_DIR`. Server-side logs and `curl` do not replace the HAR.
Without a HAR, the browser evidence is invalid and the run repeats.

## Check connection (conditional — generic)

Check that the product connects with real configuration values. Show active functionality, not an empty success (`exit 0` with no output). The check method depends on the product type.

---

## Cross-platform notes

Linux (`zenity` / `kdialog` native), macOS (`brew install zenity` / `osascript` / `kdialog` fallback), Windows (`powershell` checklist / WSL `zenity`). The local environment path is consistent across platforms.

---

## What failure looks like (and is NOT dogfooding)

- `REPLACE_WITH_*` still in env → not real configuration values.
- Component environment file missing → no auth source.
- Empty `exit 0` with no output → product loaded but did not respond.
- Connection fails or needs auth → flow incomplete.
- An assertion is written without observable evidence → not a BDD pass.
- An anomaly is detected and the verification continued anyway → Jidoka failure.
- An assertion passes only by silencing a signal (stderr, cast, swallowed error,
- A browser step runs without a HAR, or attaches to a headless browser → invalid evidence. The run repeats (no exceptions).
  arbitrary delay, monkey-patch) → No-Workarounds failure.
- Dogfood bootstrap starts a duplicate dev server, bypasses an org singleton start path, or runs two browser automation stacks for the same scenario → process-hygiene / No-Workarounds failure.
- Dogfood bootstrap continues under critical swap/RAM pressure without inventory or orphan reap → Jidoka failure.

The real test: with real configuration values and right opt-in selection, the product responds — it does not exit silently.

---

## Jidoka stop → route to /ishikawa

When a `/dogfood` check detects an anomaly, do NOT just patch the symptom and
continue. An anomaly is a Jidoka stop: unexpected output, an error, an empty
response, or a suppressed signal. Route the anomaly through **`/ishikawa`** to
identify the root cause. Fix **both** the root cause and the symptom, in that
order. This is a hard stop: the check does not pass until the cause is
understood and fixed at the source.

---

## When a CI check fails

A failing CI check is an anomaly too — start with `/explain <failing-check>` (e.g.
`/explain megalinter` or `/explain check`). It explains the failure in two layers
(prose, then technical detail) and closes with ranked actionables. Follow those;
if the fix is at the source (never a suppression), route the root cause through
`/ishikawa` as above.

---

## Related standards (SSOT pointers)

This protocol builds on the shared engineering standards. Read them before you
write evidence or fix an anomaly:

- **StS** (stderr/stream): evidence must come from a real captured log. Never
  silence stderr to pass a check.
  `shared/references/engineering-standards/stderr-stream-standards.md`
- **Jidoka**: stop on anomaly and record boundary + hypothesis before continuing.
  `shared/references/engineering-standards/jidoka.md`
- **/explain §4.5 (controlled language)**: write the dogfood report with
  controlled language (short sentences, active voice, one meaning per word).
  English → `asd-ste100-lint.py`; Spanish → `esp-ts-lint.py` (see explain §4.5).
- **Verification chain**: `/verify-evidence` runs the real tool and
  `/evidence-explicit-attribution` formats the evidence (observed vs inferred).
  A dogfood PASS is only as strong as its observable evidence.

Never duplicate these texts here. Reference them by path.

---

## Behavior-driven verification (BDD)

**Sources** — this protocol consumes two SSOT files; you do not navigate them by hand:
- Gates (Jidoka / No-Workarounds) — `assurance-toolkit/references/testing/e2e-protocol.md`.
- Multi-language matcher translation (Chai/Jest/pytest/Dart/…) — `conventions/matcher-contract.md`.

Confirm the product **behaves** as specified, expressed as natural-language assertions —
not raw technical asserts. Format every claim as:

```
Given <real precondition>
When  <I exercise the real path>
Then  <observable behavior is true>
      <evidence: observed output, not a string>
```

Rules:

- **Given** states the real configuration precondition (credential/endpoint/scope).
- **When** exercises the real, active code path — not a mock, not a stub.
- **Then** asserts the behavior in natural language and names the concrete observed evidence.
- Every assertion is **falsifiable**: it states what would falsify it.
- A "Then" that cannot be tied to observed evidence is not a pass.

---

## Jidoka gate — stop on anomaly

If any assertion fails, or an anomaly is detected (unexpected output, error, timeout,
empty response), the verification **STOPS**. Record:

1. The exact anomaly (observed behavior vs expected).
2. The owning boundary where the signal was lost or distorted.
3. The root-cause hypothesis (5-Whys) before any fix.

The verification is not passing until the anomaly's cause is understood and the source
corrected — not merely suppressed.

---

## No-Workarounds gate — a suppressed signal is a failure

Each assertion must be satisfied **without** a workaround. The verification FAILS if
passing required:

- Silencing stderr/stdout to hide an error.
- Casting/ignoring a type error instead of fixing the type truth.
- Swallowing an exception in a catch block.
- Adding an arbitrary delay/retry to "wait for it to settle".
- Monkey-patching a boundary you do not own.
- Copy-paste "adaptation" that does not actually fit.

The `Escape Valve` applies only when the root cause is genuinely external and the
workaround is isolated, commented, tracked with a canary test and a review date — and
even then the assertion must state the external limitation explicitly.

---

## Local validation prerequisite

This protocol assumes a mechanism already exists for validating credentials locally (e.g., `supabase` CLI local-development workflow for project-level auth). See `https://supabase.com/docs/guides/local-development/cli-workflows#move-an-existing-project-to-local-development` for an example of local credential validation before `/dogfood` runs.

## Migrated from SKILL.md (SSS remediation)

Conceptual practice (`eating your own dog food`). Read and follow:

[`references/dogfood/protocol.md`](../../references/dogfood/protocol.md)

Not a `scripts/*` restriction-check script. Not a `BLOCKED` gate. Confirm live behavior (`~/.local/.google-workspace.env`, `zenity --forms/--checklist`, plugin load, `mcp list` connected) per the protocol.
