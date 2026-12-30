# Typeform Build Forms (API)

> Tool operation only. Feedback analysis, course evaluation, and
> survey reporting stay with the existing feedback skills.
> Live check: PENDING. No smoke test ran against a real
> Typeform account in this change. Do not claim a successful call
> until a read call succeeds with a user-owned token.

## Purpose

Build forms and read responses in a Typeform workspace that the
user owns or administers.

## When to use / when not to use

Use: list forms. Read one form. Create a form from a payload the
user approved. Read responses for a form.

Do not use: analyze responses. Score a course. Write a retro
report. Analysis belongs to the feedback skills. This skill moves
data in and out only.

## Auth

- Token: personal access token (or OAuth token) in the environment
  variable `TYPEFORM_API_TOKEN`. The user creates the token in
  Typeform account settings, with scope for the forms in use.
  Never paste the token into chat, files, or logs.
- Header: `Authorization: Bearer <token>`.

## Check first (mandatory)

1. Check the create-form payload shape against the current
   Typeform API documentation. The payload structure is the part
   of this API that changes most often.
2. Run one read-only call first (list forms). Report the result.
   On `401`, stop and tell the user the token or its scope is
   wrong.

## Workflow

Base: `https://api.typeform.com`

1. List forms (read-only):

```bash
curl -s -H "Authorization: Bearer $TYPEFORM_API_TOKEN" \
  https://api.typeform.com/forms
```

2. Read one form before any change to it (read-only):

```bash
curl -s -H "Authorization: Bearer $TYPEFORM_API_TOKEN" \
  https://api.typeform.com/forms/<FORM_ID>
```

3. Create a form. Show the full payload to the user, field by
   field. Wait for user approval. Then send:

```bash
curl -s -X POST -H "Authorization: Bearer $TYPEFORM_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{<APPROVED PAYLOAD>}' \
  https://api.typeform.com/forms
```

4. Read responses for a form (read-only). Paginate until no
   `page_count` remains. Report counts and the raw answers. Do
   not summarize sentiment or scores in this skill:

```bash
curl -s -H "Authorization: Bearer $TYPEFORM_API_TOKEN" \
  "https://api.typeform.com/forms/<FORM_ID>/responses?page=1&page_size=100"
```

## Check after write

Read the new form back by ID and report its title and field count.
A create counts as done only when the read-back matches the
approved payload.

## Limits

- On `429`: stop, wait, retry once, then report the failure.
- Plan gates exist for response volume. A `403` means stop and
  report the plan limit. Do not work around it.
- Hidden fields, logic, and thank-you screens are payload parts.
  Include them in the shown payload or leave them out by default.
  Never add them silently.

## Cross-references

- Analysis frontier: feedback skills in `instructional-design-toolkit`
  and `revenue-growth-toolkit`.
- Siblings in this toolkit: `calendly-schedule-meetings` for booking
  forms in a scheduling flow.
