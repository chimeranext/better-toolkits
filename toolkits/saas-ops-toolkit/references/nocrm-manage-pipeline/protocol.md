# NoCRM Manage Pipeline (API v2)

> Tool operation only. Pipeline health analysis (coverage, forecast,
> velocity) stays upstream in `revenue-ops`.
> Live check: PENDING. No smoke test ran against a real
> NoCRM account in this change. Do not claim a successful call
> until a read call succeeds with a user-owned key.

## Purpose

Operate lead records in a NoCRM account that the user owns or
administers. List leads. Read one lead. Create and update records.
Move a lead to a named pipeline step.

## When to use / when not to use

Use: list leads. Read one lead. Create a lead. Update lead fields.
move a lead to an exact pipeline step after check.

Do not use: compute coverage. Forecast close dates. Judge velocity.
decide which leads matter. Those belong to upstream `revenue-ops`
and `revenue-ops-triage`.

## Auth

- Base URL: the account API URL in the environment variable
  `NOCRM_API_URL` (for example `https://<account>.nocrm.io`). The
  user copies it from account settings.
- Key: API key in the environment variable `NOCRM_API_KEY`.
  Header: `X-API-KEY: <key>` (check the exact header name in the
  current NoCRM API docs). Never paste the key into chat, files,
  or logs.

## Check first (mandatory)

1. Check the lead resource paths, the pipeline step field, and
   the header name against the current NoCRM API documentation.
   Step field names differ per account setup.
2. Run one read-only call first (list leads). Report the result.
   On `401` or `403`, stop and tell the user the key or its
   permissions are wrong.

## Workflow

Base: `$NOCRM_API_URL/api/v2`

1. List leads (read-only). Note the pagination fields in the
   response and follow them to the end:

```bash
curl -s -H "X-API-KEY: $NOCRM_API_KEY" \
  "$NOCRM_API_URL/api/v2/leads"
```

2. Read one lead before any change (read-only):

```bash
curl -s -H "X-API-KEY: $NOCRM_API_KEY" \
  "$NOCRM_API_URL/api/v2/leads/<LEAD_ID>"
```

3. Create a lead. Show the exact payload to the user. Wait for
   check. Then send:

```bash
curl -s -X POST -H "X-API-KEY: $NOCRM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{<APPROVED PAYLOAD>}' \
  "$NOCRM_API_URL/api/v2/leads"
```

4. Update a lead or move it to a pipeline step. Read the lead
   first. Show the current step and the exact target step. Wait
   for user approval. Then send the update with the exact step
   field name checked in the check-first step.

## Check after write

Read the lead back by ID and report its fields and current step.
A move counts as done only when the read-back shows the new step.

## Limits

- On `429`: stop, wait, retry once, then report the failure.
- A step name without a fresh read is a guess. Always read first.
- Bulk moves need one check with every lead ID and target
  step shown before the first write.
- Delete, if the account exposes it: check the exact lead ID
  from a fresh read first. Default to no delete.

## Cross-references

- Frontier: `revenue-ops` and `revenue-ops-triage` in
  `revenue-growth-toolkit` for pipeline analysis and ordering.
- Siblings in this toolkit: `activecampaign-manage-campaigns` for
  contacts inside the email platform.
