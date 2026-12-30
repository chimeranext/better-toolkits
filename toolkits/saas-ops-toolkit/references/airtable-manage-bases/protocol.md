# Airtable Manage Bases (Web API)

> Tool operation only. Base schema design and reporting decisions
> stay out of this skill. Live check: PENDING. No smoke
> test ran against a real Airtable account in this change. Do not
> claim a successful call until a read call succeeds with a
> user-owned token.

## Purpose

Read and change records in Airtable bases that the user owns or
administers.

## When to use / when not to use

Use: list bases and tables. Read records. Create, update, or delete
records.

Do not use: design a new base schema without user direction. Decide
what the data means. Build reports. Schema shape comes from the
user. This skill operates records inside an existing schema.

## Auth

- Token: personal access token in the environment variable
  `AIRTABLE_API_TOKEN`, with scopes for the bases in use. The user
  creates the token in the Airtable developer portal. Never paste
  the token into chat, files, or logs.
- Header: `Authorization: Bearer <token>`.

## Check first (mandatory)

1. Check the base, table, and field names against the current
   Airtable Web API documentation and a fresh meta read. Field
   names are exact, spaces included.
2. Run one read-only call first (list bases). Report the result.
   On `401`, stop and tell the user the token or its scopes are
   wrong.

## Workflow

Base: `https://api.airtable.com/v0`

1. List bases, then tables (read-only):

```bash
curl -s -H "Authorization: Bearer $AIRTABLE_API_TOKEN" \
  https://api.airtable.com/v0/meta/bases
curl -s -H "Authorization: Bearer $AIRTABLE_API_TOKEN" \
  https://api.airtable.com/v0/meta/bases/<BASE_ID>/tables
```

2. Read records before any write (read-only). Follow the `offset`
   value in the response until it is absent:

```bash
curl -s -H "Authorization: Bearer $AIRTABLE_API_TOKEN" \
  "https://api.airtable.com/v0/<BASE_ID>/<TABLE_ID>"
```

3. Create a record. Show the exact payload to the user. Wait for
   check. Then send:

```bash
curl -s -X POST -H "Authorization: Bearer $AIRTABLE_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"records":[{"fields":{<FIELDS>}}]}' \
  https://api.airtable.com/v0/<BASE_ID>/<TABLE_ID>
```

4. Update a record with `PATCH` on the same URL. Show the exact
   field changes first and wait for user approval.

5. Delete a record. Read it first. Delete only by the exact record
   ID from that read. Show the ID and the record summary to the
   user and wait for user approval:

```bash
curl -s -X DELETE -H "Authorization: Bearer $AIRTABLE_API_TOKEN" \
  "https://api.airtable.com/v0/<BASE_ID>/<TABLE_ID>?records[]=<RECORD_ID>"
```

## Check after write

Read the record back by ID (`GET /<BASE_ID>/<TABLE_ID>/<RECORD_ID>`)
and report the fields. For a delete, a `404` on the read-back is
the success signal.

## Limits

- On `429`: stop, wait, retry once, then report the failure.
- Paginate with `offset`. A first page alone is not the full table.
- Field names must match the meta read exactly, case included.
- Batch writes: check the full batch payload before the first
  call. One error in a batch stops the batch.

## Cross-references

- Siblings in this toolkit: `clickup-manage-tasks` for task records.
