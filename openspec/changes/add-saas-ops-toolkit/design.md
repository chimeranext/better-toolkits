# Design — add-saas-ops-toolkit

## D1 — Layout

```
toolkits/saas-ops-toolkit/
├── .claude-plugin/plugin.json   # v0.1.0, BSL-1.1, mirrors logistics-toolkit
├── package.json                 # catalog: source chimeranext/better-toolkits, 6 skills
├── README.md                    # purpose + frontier vs revenue-growth-toolkit
├── skills/<name>/SKILL.md       # 6 thin shims (frontmatter + protocol link)
└── references/<name>/protocol.md  # 6 protocols (SSOT)
```

The layout mirrors `toolkits/logistics-toolkit/` and the thin-shim
pattern in `shared/skills/gwscli*` and
`toolkits/revenue-growth-toolkit/skills/`. The shim carries routing
text only. The protocol carries the full procedure.

## D2 — Frontier against revenue-growth-toolkit

The rule is one sentence: strategy stays upstream, tool operation
stays here.

| Question | Owner |
|---|---|
| Which channel, budget, price, or funnel step? | `revenue-growth-toolkit` |
| Pipeline coverage, forecast accuracy, velocity? | `revenue-ops` (upstream) |
| Create or update a task in ClickUp? | `clickup-manage-tasks` (here) |
| Create a record in an Airtable base? | `airtable-manage-bases` (here) |
| Book or list a Calendly event? | `calendly-schedule-meetings` (here) |
| Build a Typeform form or read responses? | `typeform-build-forms` (here) |
| Send mechanics for an ActiveCampaign campaign? | `activecampaign-manage-campaigns` (here) |
| Create or move a NoCRM lead record? | `nocrm-manage-pipeline` (here) |

Two boundary cases are stated in the README and in the protocols:

- NoCRM: record operations live here. Pipeline health analysis
  (coverage, forecast, velocity) stays in upstream `revenue-ops`.
- ActiveCampaign: send mechanics live here. Campaign strategy,
  budget, and kill rules stay in `revenue-growth-toolkit`.

If a request asks why, how much, or in what order, the answer is
upstream. If a request asks to create, read, update, or delete a
record in a named tool, the answer is in this toolkit.

## D3 — Protocol shape (all six)

1. Purpose and scope.
2. When to use and when not to use. The not-use list names the
   upstream skill that owns the excluded work.
3. Auth: the token comes from a named environment variable. The
   user owns the token. No token enters the repository, chat, or
   logs. The account base URL for multi-tenant tools
   (ActiveCampaign, NoCRM) also comes from the environment.
4. Check first: check the endpoint and the field names against
   the vendor documentation or the live `--help` surface before the
   first call. Vendor surfaces drift. This step is mandatory because
   no live smoke test ran in this change.
5. Read before write: list or read the target object first. Show
   the exact payload to the user. Get check. Then write.
6. Check after write: read the object back and report the result.
7. Limits: a short list of known gaps and the pending live
   check status.

## D4 — Safety rules (all six)

- Read-only calls need no check. Write, send, and delete
  calls need explicit user approval of the exact payload.
- A campaign send, a meeting invite, and a bulk record change are
  write operations. They always require check.
- Delete operations require the exact object ID from a fresh read.
  A name alone is not an ID.
- Rate limits: stop on a `429` response. Wait. Retry once. Report
  the failure if the retry fails. Do not loop.
- Errors: report the HTTP status and the vendor error code. Do not
  print the token. Do not print full request headers.

## D5 — Endpoint basis and its limit

Each protocol cites the public REST base of the vendor. The bases are
ClickUp API v2, Airtable Web API, Calendly API, and Typeform API.
ActiveCampaign uses API v3. NoCRM uses API v2. Each protocol also
cites the core resources for the operations in scope. These bases are
the documented public surfaces of each vendor at the time of writing.

Limit, stated in every protocol: field names and plan gates change
without notice. The check-first step exists for this reason. No
protocol in this change claims a successful call against a real
account. Live check per tool is pending and is listed per
tool in the evidence file.

## D6 — Registration

Excluded by contract from this change: the root
`.claude-plugin/marketplace.json`, the web toolkit registries, and
any edit to `revenue-growth-toolkit`. The controller registers the
new toolkit after review. Until that step, the toolkit installs
through its own `package.json` catalog only.
