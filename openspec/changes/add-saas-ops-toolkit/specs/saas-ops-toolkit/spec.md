# saas-ops-toolkit Specification

## Purpose

A new toolkit for SaaS tool operation: tasks, bases, meetings,
forms, email campaigns, and CRM lead records. Strategy stays in
`revenue-growth-toolkit`. This toolkit operates the tools. It does
not decide channel, budget, price, or funnel order.

## ADDED Requirements

### Requirement: ClickUp task operations skill

The toolkit SHALL provide `clickup-manage-tasks`: list teams,
spaces, and lists. Read tasks. Create and update tasks. And close
tasks, through the ClickUp API v2 surface. The protocol SHALL
require a read of the target list before any task write. It SHALL
require user approval of the exact payload before any write. It
SHALL require a read-back after any write.

#### Scenario: Task create checked before write
- **WHEN** the user asks to create a ClickUp task
- **THEN** the protocol lists the target list first, shows the exact
  payload, waits for user approval, creates the task, and reads it
  back

#### Scenario: Strategy question routed upstream
- **WHEN** the user asks which tasks matter most this sprint
- **THEN** the protocol routes the prioritization question to the
  upstream planning skills and limits itself to the record operation

### Requirement: Airtable base operations skill

The toolkit SHALL provide `airtable-manage-bases`: list bases and
tables. Read records. Create, update, and delete records through
the Airtable Web API. Delete SHALL require the exact record ID from
a fresh read.

#### Scenario: Record delete uses a fresh ID
- **WHEN** the user asks to delete an Airtable record
- **THEN** the protocol reads the record first and deletes only by
  the exact record ID from that read

### Requirement: Calendly scheduling operations skill

The toolkit SHALL provide `calendly-schedule-meetings`: read the
current user. List event types. List scheduled events. And create
scheduling links through the Calendly API. Creation of an event on
behalf of a guest SHALL require check of invitee, event
type, and time before the call.

#### Scenario: Invite checked before creation
- **WHEN** the user asks to book a meeting through Calendly
- **THEN** the protocol checks event type, invitee, and time with
  the user before it creates the event

### Requirement: Typeform operations skill

The toolkit SHALL provide `typeform-build-forms`: list forms. Read
one form. Create a form from a shown payload. And read form
responses through the Typeform API. Response analysis for courses
SHALL stay out of scope and route to the existing feedback skills.

#### Scenario: Form payload shown before create
- **WHEN** the user asks to build a new Typeform form
- **THEN** the protocol shows the full form payload, waits for
  check, creates the form, and reads it back

### Requirement: ActiveCampaign operations skill

The toolkit SHALL provide `activecampaign-manage-campaigns`: list
accounts resources (lists, contacts, campaigns). Create or update
contacts. Create campaign drafts. And send a campaign only after
explicit user approval of list, subject, and content. Budget and
kill-rule decisions SHALL stay upstream in
`revenue-growth-toolkit`.

#### Scenario: Campaign send requires explicit user approval
- **WHEN** the user asks to send an ActiveCampaign campaign
- **THEN** the protocol shows list, subject, and content, waits for
  explicit user approval, and only then sends

### Requirement: NoCRM pipeline record operations skill

The toolkit SHALL provide `nocrm-manage-pipeline`: list leads.
read one lead. Create and update lead records. And move a lead to a
named pipeline step through the NoCRM API. Pipeline health analysis
(coverage, forecast, velocity) SHALL stay upstream in
`revenue-ops`.

#### Scenario: Lead move checked with exact step
- **WHEN** the user asks to move a lead to another pipeline step
- **THEN** the protocol reads the lead first, checks the exact
  target step with the user, moves the lead, and reads it back

### Requirement: Frontier against revenue-growth-toolkit

The toolkit README and every protocol SHALL state the frontier:
this toolkit performs record operations in named SaaS tools.
`revenue-growth-toolkit` owns strategy, budgets, pricing, funnel
decisions, and pipeline health analysis. No file in this toolkit
SHALL copy or restate an upstream strategy protocol.

#### Scenario: Strategy request detected
- **WHEN** a request asks why, how much, or in what order
- **THEN** the receiving skill names the upstream owner and does
  not answer the strategy question itself

### Requirement: Safety and honesty of claims

Every protocol SHALL state: the token comes from a named
environment variable owned by the user. No secret enters the
repository. Field names and endpoints must be checked against the
vendor surface before the first call. Write, send, and delete need
user check. Every write needs a read-back. No protocol SHALL
claim a successful live operation. Each protocol SHALL state that
live proof is pending until a smoke test runs against a
real account with user approval.

#### Scenario: First use on a fresh machine
- **WHEN** an agent uses a skill from this toolkit for the first
  time
- **THEN** the protocol requires the check-first step and a
  read-only first call. It also requires a report. The report states
  that live proof is still pending if no smoke test has run
