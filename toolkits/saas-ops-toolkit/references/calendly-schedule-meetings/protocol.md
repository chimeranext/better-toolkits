# Calendly Schedule Meetings (API)

> Tool operation only. Availability policy and meeting strategy stay
> out of this skill. Live check: PENDING. No smoke test ran
> against a real Calendly account in this change. Do not claim a
> successful call until a read call succeeds with a user-owned
> token.

## Purpose

Read event types and scheduled events, and create scheduling links
or events in a Calendly account that the user owns or administers.

## When to use / when not to use

Use: identify the current user. List event types. List scheduled
events. Create a one-time scheduling link. Cancel an event after
check.

Do not use: set availability policy. Decide meeting cadence. Choose
who should meet whom. Those decisions come from the user.

## Auth

- Token: personal access token in the environment variable
  `CALENDLY_API_TOKEN`. The user creates the token in Calendly
  account settings. Never paste the token into chat, files, or logs.
- Header: `Authorization: Bearer <token>`.

## Check first (mandatory)

1. Check the resource names and the current-user resource against
   the current Calendly API documentation. URI shapes change
   between API versions.
2. Run one read-only call first (`GET /users/me`). Report the
   result. On `401`, stop and tell the user the token is invalid.

## Workflow

Base: `https://api.calendly.com`

1. Get the current user and keep the user URI (read-only):

```bash
curl -s -H "Authorization: Bearer $CALENDLY_API_TOKEN" \
  https://api.calendly.com/users/me
```

2. List event types for that user (read-only):

```bash
curl -s -H "Authorization: Bearer $CALENDLY_API_TOKEN" \
  "https://api.calendly.com/event_types?user=<USER_URI>"
```

3. List scheduled events before any booking action (read-only):

```bash
curl -s -H "Authorization: Bearer $CALENDLY_API_TOKEN" \
  "https://api.calendly.com/scheduled_events?organization=<ORG_URI>&status=active"
```

4. Create a scheduling link. Show event type, max bookings, and
   expiry to the user. Wait for user approval. Then send:

```bash
curl -s -X POST -H "Authorization: Bearer $CALENDLY_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"max_event_count":1,"owner":"<EVENT_TYPE_URI>","owner_type":"event_type"}' \
  https://api.calendly.com/scheduling_links
```

5. Book on behalf of a guest only through the vendor flow for the
   exact event type URI. Do this only after the user checks invitee
   name, invitee email, event type, and time. Never invent a time
   slot.

6. Cancel an event. Read the event first. Show event name, time,
   and invitee to the user. Wait for user approval. Then send the
   cancellation call for that exact event UUID (check the exact
   path in the current docs).

## Check after write

Read the scheduling link or the event back and report its URI,
event name, and time. A cancel counts as done only when a read-back
shows the cancelled state.

## Limits

- On `429`: stop, wait, retry once, then report the failure.
- URIs are opaque. Copy them from read responses. Do not build
  them by hand.
- Time zones: report times with the zone from the read response.
  Do not convert silently.

## Cross-references

- Frontier: meeting policy stays with the user. Revenue strategy
  stays upstream in `revenue-growth-toolkit`.
