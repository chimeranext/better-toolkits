# ClickUp Manage Tasks (API v2)

> Tool operation only. Task prioritization, sprint order, and revenue
> pipeline analysis stay upstream in `revenue-growth-toolkit`.
> Live check: PENDING. No smoke test ran against a real
> ClickUp account in this change. Do not claim a successful call
> until a read call succeeds with a user-owned token.

## Purpose

Create, read, update, and close tasks in ClickUp workspaces that the
user owns or administers.

## When to use / when not to use

Use: list teams, spaces, or lists. Read tasks in a list. Create a
task. Update a task (name, status, assignee, due date). Close a task.

Do not use: decide which task matters most. Plan a sprint. Analyze
revenue pipeline health. Those belong to upstream planning and
`revenue-ops` skills.

## Auth

- Token: personal API token in the environment variable
  `CLICKUP_API_TOKEN`. The user creates the token in ClickUp account
  settings. Never paste the token into chat, files, or logs.
- Header: `Authorization: <token>` (ClickUp accepts the raw token.
  Check the exact header form in the current API docs).

## Check first (mandatory)

1. Check the base and the task field names against the current
   ClickUp API documentation. Vendor surfaces drift.
2. Run one read-only call first (list teams). Report the result.
   If the call fails with `401`, stop and tell the user the token
   is invalid or expired. Do not retry with a second token.

## Workflow

Base: `https://api.clickup.com/api/v2`

1. Find the workspace. List teams (read-only):

```bash
curl -s -H "Authorization: $CLICKUP_API_TOKEN" \
  https://api.clickup.com/api/v2/team
```

2. List spaces in the team, then lists in the space (read-only):

```bash
curl -s -H "Authorization: $CLICKUP_API_TOKEN" \
  https://api.clickup.com/api/v2/team/<TEAM_ID>/space
curl -s -H "Authorization: $CLICKUP_API_TOKEN" \
  https://api.clickup.com/api/v2/space/<SPACE_ID>/list
```

3. Read tasks in the target list before any write (read-only):

```bash
curl -s -H "Authorization: $CLICKUP_API_TOKEN" \
  https://api.clickup.com/api/v2/list/<LIST_ID>/task
```

4. Create a task. Show the exact payload to the user. Wait for
   check. Then send:

```bash
curl -s -X POST -H "Authorization: $CLICKUP_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"<TASK NAME>","description":"<TEXT>"}' \
  https://api.clickup.com/api/v2/list/<LIST_ID>/task
```

5. Update or close a task. Check the exact change first. A close
   is a status update. Check the exact status name from a fresh
   read of the task:

```bash
curl -s -X PUT -H "Authorization: $CLICKUP_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"<EXACT STATUS>"}' \
  https://api.clickup.com/api/v2/task/<TASK_ID>
```

## Check after write

Read the task back by ID and report its name, status, and list:

```bash
curl -s -H "Authorization: $CLICKUP_API_TOKEN" \
  https://api.clickup.com/api/v2/task/<TASK_ID>
```

A write counts as done only when the read-back shows the change.

## Limits

- On `429`: stop, wait, retry once, then report the failure.
- A name is not an ID. Always take IDs from a read response.
- Bulk changes need one check per batch, with the full list
  of task IDs shown before the first write.
- Status names are workspace-specific. Copy them from a read. Do
  not guess `closed` spellings.

## Cross-references

- Frontier: `revenue-growth-toolkit` (strategy, `revenue-ops`).
- Siblings in this toolkit: `airtable-manage-bases` for base records.
