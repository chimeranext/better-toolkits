# hootsuite-manage-accounts — protocol

## Purpose

This skill manages Hootsuite-connected social profiles and scheduled
messages through the Hootsuite developer platform: resolve the
organization's social profiles, then schedule approved messages with
human confirmation.

## Frontier (normative)

- This skill uses the direct Hootsuite APIs. Organic publishing
  through the Publora MCP belongs to `social-publishing`; do not mix
  the two paths in one task.
- Buffer scheduling belongs to `buffer-schedule-posts`. Paid
  campaigns belong to `media-plan` and `meta-graph-api`.
- Analytics reads require the `analytics:read` scope (see auth);
  publishing-only tokens cannot read analytics. Social reporting for
  a brand connected in Metricool belongs to `metricool-report-social`.

## Access gating (read before promising anything)

Hootsuite API access is gated: it requires a Hootsuite developer
app linked to an organization, and token exchange follows the
organization/member grant flows below. An approved app and a plan
that includes API access are preconditions, not details. State this
gate to the user before estimating timelines; do not promise that a
token can be minted on demand.

## Credentials and auth (verified 2026-12-15)

```bash
export HOOTSUITE_CLIENT_ID="..."
export HOOTSUITE_CLIENT_SECRET="..."
export HOOTSUITE_ORGANIZATION_ID="..."
export HOOTSUITE_MEMBER_ID="..."        # only for the member_app grant
```

Token endpoint: `POST https://platform.hootsuite.com/oauth2/token`
(HTTP Basic with client id/secret).

Organization app grant (delegated, persistent):

```bash
curl -s -X POST -u "${HOOTSUITE_CLIENT_ID}:${HOOTSUITE_CLIENT_SECRET}" \
  -d "grant_type=organization_app" \
  -d "organization_id=${HOOTSUITE_ORGANIZATION_ID}" \
  "https://platform.hootsuite.com/oauth2/token"
```

- Optional scope `analytics:read` adds analytics access. Omitting it
  defaults to offline (publishing) scope only. Choose the scope
  deliberately and state it in the confirmation summary.
- Member app grant: same endpoint with
  `grant_type=member_app` and `member_id=<installing member>`.

Store the returned access token in the environment of the executing
process only. Never commit it; never paste it into chat.

## API surface

Base: `https://platform.hootsuite.com`, header
`Authorization: Bearer <access-token>`.

### Resolve social profiles (read-only)

```bash
curl -s -H "Authorization: Bearer ${HOOTSUITE_ACCESS_TOKEN}" \
  "https://platform.hootsuite.com/v1/socialProfiles"
```

Each profile carries `id`, `type` (network, e.g. `FACEBOOK`),
`socialNetworkId`, `socialNetworkUsername`, and `owner`. The numeric
profile `id` is the scheduling target; the username is the human
check. Verify both before every schedule.

### Schedule a message (WRITE: confirm first)

`POST /messages` schedules a message and returns HTTP 201 with the
scheduled message object. Permission requirements from the official
docs: a social-network permission of **Limited or above**, or the
custom permission **Publish Message** / **Publish Message with
Approval**. When approval is required, the message enters Hootsuite's
approval flow and does not publish until a human approves it in
Hootsuite — tell the user which path applies instead of promising a
publish time.

## Mandatory confirmation gate

Before `POST /messages`, show and get explicit approval for:

1. Target profile: `type`, `socialNetworkUsername`, and profile `id`,
   resolved in this session from `/v1/socialProfiles`.
2. Exact message text and any media attachments.
3. Scheduled date/time with timezone, and whether approval flow
   applies.
4. The token scope in use (publishing only, or analytics:read).

## Rate limits (verified)

Hootsuite enforces 20 requests/second and a maximum daily quota of
100,000 calls per day per account. Responses carry quota headers:
`X-Account-Quota`, `X-Account-Quota-Used`, and
`X-Account-Rate-Limit-Requests-Remaining` (per-node values; use as a
guide). Back off on quota errors; batch profile resolution instead of
polling.

## Anti-patterns

| Anti-pattern | Consequence | Fix |
|---|---|---|
| Scheduling by username from memory | Post on the wrong profile | Resolve `/v1/socialProfiles` each session |
| Publishing-only token used for analytics reads | 403 on analytics calls | Request `analytics:read` scope |
| Promising publish time under approval flow | Silent holding queue | State approval path to user |
| Ignoring quota headers | Throttled account | Monitor `X-Account-Quota-Used` |

## Smoke checklist — PENDING

Not executed at authoring time: no Hootsuite developer app, client
credentials, or organization existed in the authoring environment
(2026-12-15). On first real use:

1. Exchange an organization token with publishing scope only.
   Expected: HTTP 200 with `access_token`.
2. `GET /v1/socialProfiles`. Expected: HTTP 200, profiles with `id`
   and `type`. Record quota headers.
3. Write smoke (test profile only, explicit instruction): schedule one
   approved test message; verify it appears in Hootsuite. Note whether
   approval flow intercepted it.

Do not claim Hootsuite access until steps 1–2 pass; do not claim
publishing works until step 3 passes.

## References

- Hootsuite developer platform, organization apps and OAuth2 token:
  https://developer.hootsuite.com/platform/developer-apps/org-app/
- Hootsuite developer platform, member apps:
  https://developer.hootsuite.com/platform/developer-apps/member-app/
- Social profiles endpoint (`GET /v1/socialProfiles`):
  https://developer.hootsuite.com/perch/guides/schedule-a-post/
- Rate limits: https://developer.hootsuite.com/platform/rate-limits/
