# Design

## Context

Jidoka record (2026-12-15): the credential SSOT called PostHog and
Stitch "env-only by design". Owner review rejected that framing:
env-only is an unmigrated leftover, inconsistent with the established
pattern. Anomaly boundary: credential resolution in
`posthog-multi-workspace` and `stitch-multi-workspace`. Root-cause hypothesis:
both servers predate the TOML pattern (Linear/Slack) and were never
migrated when the pattern became canonical.

Current state:

- PostHog (`shared/mcp/posthog-multi-workspace/server.js`): `host()`
  reads `POSTHOG_HOST` or `http://localhost:8000`; `requireKey()`
  reads `POSTHOG_PERSONAL_API_KEY`; `projectId()` reads
  `POSTHOG_PROJECT_ID` or `"1"`. `posthogApi()` composes all three
  per call. No workspace concept; no file.
- Stitch (`shared/mcp/stitch-multi-workspace/server.js`): the access
  token is minted per call by shelling out to
  `gcloud auth print-access-token` (no stored secret).
  `callStitch()` requires `STITCH_GCP_PROJECT` for the
  `X-Goog-User-Project` quota header; the single tool resolves its
  project id as param ?? `STITCH_PROJECT_ID` env.

## Goals / Non-Goals

**Goals:**

- Same resolution contract as Linear/Slack/Notion: explicit
  `workspace` -> legacy env -> TOML `default`; unknown alias lists
  names only; secrets never in errors, chat, or repo files.
- Zero breakage: exported helpers and env-only installs keep working
  with identical defaults.

**Non-Goals:**

- Storing a static Stitch access token. Tokens expire in ~1 hour;
  minting via `gcloud` per call stays.
- Changing Ads per-call credentials (not flagged; multi-network
  secrets arrive per call by design of that server's tools).
- Publishing or syncing anything beyond the two server folders and
  the credential SSOT docs.

## Decisions

### D1: PostHog config is a per-alias triple in one flat TOML

Flat keys only, same parser as Linear: `<alias>` = API key,
`<alias>_host` = base URL, `<alias>_project_id` = project id.
`resolvePosthogConfig(workspace)` returns one consistent snapshot
`{key, host, projectId}`: explicit alias (TOML token required;
host/project from alias keys, then env, then defaults), else env
key with env host/project (today's behavior), else TOML `default`
alias triple, else throw. `host()`/`requireKey()`/`projectId()`
keep their signatures and delegate to the resolver so existing
tests and callers keep working. `posthogApi` resolves once per call
so key/host/project cannot drift apart mid-request.

### D2: Stitch TOML stores project configuration, not the token

Flat keys `<alias>_gcp_project` and `<alias>_project_id`.
`resolveStitchConfig(workspace)` returns
`{gcpProject, projectId?}`: explicit alias requires the gcp_project
key (unknown alias lists alias bases only); no workspace reads env
first (today's behavior), then the TOML `default` alias pair.
`callStitch` uses the resolved GCP project for the quota header.
The tool's explicit `projectId` parameter still wins over the
resolved default stitch project. The `gcloud` token minting is
unchanged.

### D3: SSOT fix is part of the change

`shared/bootstrap/agents/better.md` moves PostHog and Stitch into
the credential table (file, override env, legacy fallback) and the
env-only sentence is deleted. Ads remains documented as per-call
credentials. `AGENTS.md` mirror gets the two new paths. The better
profile cascade is re-synced after the edit.

## Risks

- Alias suffix parsing: a PostHog alias literally ending in `_host`
  would collide with the suffix convention. Alias names in the
  available-listing filter out `_host`/`_project_id` suffix keys, so
  a token key must not end with those suffixes; documented by the
  naming convention itself.
- Host values contain `=`? No; URLs never contain `=` before any
  query string, and the flat parser splits on the first `=`.
- Existing tests that call `host()`/`requireKey()` without env could
  observe a developer-machine TOML. New tests always pin
  `POSTHOG_CREDENTIALS_FILE`/`STITCH_CREDENTIALS_FILE` to temp files;
  existing suites already control their env vars and run where no
  such TOML exists by default.
