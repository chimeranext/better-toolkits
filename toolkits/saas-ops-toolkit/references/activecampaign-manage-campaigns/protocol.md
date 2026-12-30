# ActiveCampaign Manage Campaigns (API v3)

> Tool operation only. Campaign strategy, budget pacing, and kill
> rules stay upstream in `revenue-growth-toolkit`.
> Live check: PENDING. No smoke test ran against a real
> ActiveCampaign account in this change. Do not claim a successful
> call until a read call succeeds with user-owned credentials.

## Purpose

Operate lists, contacts, and campaigns in an ActiveCampaign account
that the user owns or administers, through API v3.

## When to use / when not to use

Use: list lists, contacts, and campaigns. Create or update a
contact. Create a campaign draft. Send a campaign after explicit
user approval.

Do not use: choose audiences for strategy reasons. Set budgets.
Decide pause or kill. Those belong to `revenue-growth-toolkit`
(`media-plan`, `budget-pacing`, `kill-rules`).

## Auth

- Base URL: the account API URL in the environment variable
  `ACTIVECAMPAIGN_API_URL` (for example
  `https://<account>.api-us1.com`). The user copies it from account
  settings.
- Token: account API key in the environment variable
  `ACTIVECAMPAIGN_API_TOKEN`. Header: `Api-Token: <token>`.
  Never paste the token into chat, files, or logs.

## Check first (mandatory)

1. Check the resource paths and the send payload shape against
   the current ActiveCampaign API v3 documentation for the
   account data center in use.
2. Run one read-only call first (list lists). Report the result.
   On `401` or `403`, stop and tell the user the key or its
   permissions are wrong.

## Workflow

Base: `$ACTIVECAMPAIGN_API_URL/api/3`

1. List lists, contacts, and campaigns (read-only):

```bash
curl -s -H "Api-Token: $ACTIVECAMPAIGN_API_TOKEN" \
  "$ACTIVECAMPAIGN_API_URL/api/3/lists"
curl -s -H "Api-Token: $ACTIVECAMPAIGN_API_TOKEN" \
  "$ACTIVECAMPAIGN_API_URL/api/3/contacts?limit=100"
curl -s -H "Api-Token: $ACTIVECAMPAIGN_API_TOKEN" \
  "$ACTIVECAMPAIGN_API_URL/api/3/campaigns?limit=100"
```

2. Create or update a contact. Show the exact payload. Wait for
   check. Then send:

```bash
curl -s -X POST -H "Api-Token: $ACTIVECAMPAIGN_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"contact":{"email":"<EMAIL>","firstName":"<NAME>"}}' \
  "$ACTIVECAMPAIGN_API_URL/api/3/contacts"
```

3. Create a campaign draft. Show list ID, name, subject, from name,
   from email, and content source to the user. Wait for
   check. Then send the create call for a draft. Check
   the exact field set in the current docs before the call.

4. Send a campaign. This step is a write to real inboxes. Show the
   campaign ID, list, subject, and scheduled or immediate send
   choice. Wait for explicit user approval of the send itself.
   Then send:

```bash
curl -s -X POST -H "Api-Token: $ACTIVECAMPAIGN_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}' \
  "$ACTIVECAMPAIGN_API_URL/api/3/campaigns/<CAMPAIGN_ID>/send"
```

## Check after write

Read the contact or campaign back by ID and report its status. A
send counts as done only when the read-back shows the sent state.

## Limits

- On `429`: stop, wait, retry once, then report the failure.
- A send is irreversible. There is no undo step. The check
  in step 4 is mandatory and must name the list and the subject.
- Draft creation is safe to repeat. A send is not. Never resend to
  fix a doubt. Read the status first.
- Bulk contact imports need one check with the full count
  and source shown before the first call.

## Cross-references

- Frontier: `revenue-growth-toolkit` (`media-plan`, `budget-pacing`,
  `kill-rules`, `creative-testing`).
- Siblings in this toolkit: `nocrm-manage-pipeline` for lead records
  outside the email platform.
