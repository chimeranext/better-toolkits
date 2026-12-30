# funnel-map-journey — protocol

Version 1.0. Date: 2026-12-22.

## Purpose

Build the funnel map: a flow diagram of every stage, touchpoint, branch, and
offer, with the expected conversion on each edge. The map is the input for
`funnel-model-economics` (simulate) and `funnel-analyze-dropoff` (measure).

## Use when

- The user needs the funnel structure before spending or measuring.
- A funnel exists in someone's head and must become explicit.
- Before a simulation or a drop-off analysis: both need the same map.

## Inputs

Required:

- Offer ladder: front-end offer, upsells or downsells, and the price of each.
- Traffic sources and channels.

Optional:

- Existing pages or assets per stage.
- Real conversion data. Label each number `observed`, `benchmark`, or
  `assumed`, with its source.
- Audience segments. Map one segment per map when their paths differ.

## Method

### Step 1 — Fix the stage spine

Use this spine and drop the stages a funnel does not have:

`Traffic → Landing/Opt-in → Lead capture → Nurture (email/SMS) → Sales
page/Webinar → Order form → Upsell/Downsell → Thank you/Onboarding →
Retargeting branch`

A stage is a noun that groups nodes. It is not a step you perform.

### Step 2 — List the nodes

A node is one concrete touchpoint: ad, social post, landing page, opt-in,
thank-you page, email, SMS, webinar live, webinar replay, sales page, order
form, upsell, checkout, or thank-you.

| Field | Meaning |
|---|---|
| `id` | N1..Nn |
| `name` | what the user sees |
| `type` | page, email, sms, ad, event, offer |
| `channel` | Meta, Google, email, SMS, organic, direct |
| `owner` | who runs it |
| `asset` | URL or null |

### Step 3 — Connect the edges (branches are first-class)

| Field | Meaning |
|---|---|
| `from`, `to` | node ids |
| `label` | what happens ("opened", "clicked", "no open") |
| `conv` | expected conversion as a range with a source |
| `condition` | trigger for this edge |
| `cost` | per-event cost when known |

One node can have several outgoing edges with conditions. Example: email
opened → sales page; not opened → reminder SMS; clicked → checkout.

### Step 4 — Set the expected conversion

For every edge: `conv_low`–`conv_high`, and a source
(`observed` | `benchmark` | `assumed`). Never a single fake-precise number.

### Step 5 — Draw it

Mermaid `flowchart LR`, node ids, and edge labels:

```mermaid
flowchart LR
  G[Google] -->|100%| BP[Blog Post]
  BP -->|opt-in 20-40%| OI[Opt In]
  OI --> TY[Thank You]
  TY --> E1[Email 1]
  E1 -->|opened 40-60%| SP[Sales Page]
  E1 -->|no open| E2[Reminder]
  SP -->|10-25%| OF[Order Form]
  OF --> UP[Upsell]
  UP --> PUR[Purchase]
  TY --> RF[Next Funnel]
  RF --> PUR
```

Group branches with `subgraph` (email, sms, retargeting).

### Step 6 — Check the map

- Every path from traffic ends in an offer, a nurture loop, or a declared exit.
- Only traffic sources have no incoming edge.
- Every branch has a condition and a rejoin point or an exit.
- The branch probabilities out of a node sum to at most 100%.

## Outputs

- `funnel-map.md`: stage table, node table, edge table, Mermaid diagram,
  assumptions, and the list of numbers with their sources.
- One map per segment when segments differ.

## Quality rules

- Model the branches you will actually run. No decorative nodes.
- Keep the offer ladder explicit: each offer has a price.
- Distinguish visitors from leads: an opt-in converts visitors to leads.
- No credentials or personal data in the map.

## Worked example (shape only)

Opt-in 70%, survey 20%, webinar registration 60%, webinar live 75%, sales page
90%, order form, upsell 40%, thank-you; an email and SMS reminder branch before
the live webinar; a retargeting branch on the sales page. Each number would be
carried with its source; the map alone claims nothing.

## References (read 2026-12-22)

- Venture Harbour, "Top 7 Funnel Mapping Tools to Map & Simulate Your Growth".
- Growth-onomics, "9 Tools for Marketing Funnel Visualization".
- Funnel Secrets, "My 4 Favorite Funnel Mapping Tools".
- Geru walkthrough video (Nomad Funnelhacker), read with `yt-dlp` subtitles.
