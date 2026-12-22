# buffer-schedule-posts — protocol

## Purpose

This skill schedules organic posts to Buffer-connected channels
through the Buffer GraphQL API. It resolves the account's
organizations and channels, then creates scheduled posts only after
explicit human confirmation.

## Frontier (normative)

- Buffer scheduling here uses the direct Buffer API. Organic
  publishing through the Publora MCP belongs to `social-publishing`;
  do not mix the two paths in one task.
- Paid campaigns belong to `media-plan` and `meta-graph-api`.
  Analytics reporting on Buffer channels belongs to
  `metricool-report-social` (when the brand is connected there) or to
  the source platform; Buffer read metrics are not this skill's job.
- Content strategy and copy drafting happen before this skill. This
  skill schedules finished, approved copy.

## Credentials

```bash
export BUFFER_ACCESS_TOKEN="..."   # Buffer account settings (OAuth / access token)
```

Rules: env var only; never commit; never print. A token with no API
scope returns auth errors on every call — regenerate it in Buffer
settings instead of retrying.

## API surface (verified 2026-12-15)

- Endpoint: `POST https://api.buffer.com` (GraphQL), header
  `Authorization: Bearer ${BUFFER_ACCESS_TOKEN}`, JSON body
  `{"query": "...", "variables": {...}}`.
- The current public API is GraphQL. Treat REST v1 examples found in
  old blog posts as legacy material; verify against
  https://developers.buffer.com before use.

### Step 1 — resolve organization (read-only)

```graphql
query GetOrganizations {
  account {
    organizations {
      id
      name
    }
  }
}
```

### Step 2 — resolve channels (read-only)

```graphql
query GetChannels {
  channels(input: { organizationId: "your_org_id" }) {
    id
    name
    displayName
    service
    isQueuePaused
  }
}
```

### Step 3 — schedule a post (WRITE: confirm first)

```graphql
mutation CreateScheduledPost {
  createPost(input: {
    text: "Scheduled for a specific time",
    channelId: "your_channel_id",
    schedulingType: automatic,
    mode: customScheduled,
    dueAt: "2026-03-10T14:00:00Z"
  }) {
    ... on PostActionSuccess {
      post { id text }
    }
    ... on MutationError {
      message
    }
  }
}
```

Verified semantics:

- `mode: customScheduled` + `dueAt` (ISO datetime) schedules at an
  exact time. `mode: addToQueue` places the post in the channel's
  next queue slot instead; use it only when the user asks for queue
  behavior, never as a silent default.
- `schedulingType: automatic` publishes at the due time.
  `notification` notifies a human instead; name the difference in the
  confirmation prompt.
- Results are a union: `PostActionSuccess` carries the post,
  `MutationError` carries `message`. Handle both; a GraphQL HTTP 200
  with `MutationError` is a failed schedule, not a success.

## Mandatory confirmation gate

Before Step 3, show the user and wait for explicit approval of:

1. Channel: display name **and** `service` (for example Instagram),
   resolved from Step 2 in this session — never from memory.
2. Exact text, byte for byte, including links and hashtags.
3. Mode and time: exact `dueAt` with timezone, or queue placement.
4. Assets, when present (image/video URLs), listed individually.

Drafts-first rule from `media-plan` applies: prepare the payload,
present it, mutate only after approval. There is no undo guarantee
for a published post.

## Curl shape (read-only resolution)

```bash
curl -s -X POST "https://api.buffer.com" \
  -H "Authorization: Bearer ${BUFFER_ACCESS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"query":"query { account { organizations { id name } } }"}'
```

## Anti-patterns

| Anti-pattern | Consequence | Fix |
|---|---|---|
| Scheduling from a remembered channel ID | Post lands on the wrong account | Resolve channels every session |
| Treating HTTP 200 as success | Silent failed schedule | Inspect `MutationError` |
| `addToQueue` when user asked a time | Wrong publication moment | `customScheduled` + `dueAt` |
| REST v1 example from a blog post | Dead endpoint | Use current GraphQL docs |

## Smoke checklist — PENDING

Not executed at authoring time: no Buffer account or access token
existed in the authoring environment (2026-12-15). On first real use:

1. Run the organization query. Expected: HTTP 200, ≥1 organization.
2. Run the channels query for that organization. Expected: channels
   with `id`, `name`, `service`.
3. Write smoke (separate session, test channel only): schedule one
   approved test post with `customScheduled`, then verify it appears
   in Buffer as scheduled. Do not run step 3 against a production
   channel without explicit user instruction.

Do not claim Buffer access until steps 1–2 pass.

## References

- Buffer developers, getting started (endpoint, auth):
  https://developers.buffer.com/guides/getting-started.html
- Buffer developers, first post (organizations, channels):
  https://developers.buffer.com/guides/your-first-post.html
- Buffer developers, create scheduled post example:
  https://developers.buffer.com/examples/create-scheduled-post.html
