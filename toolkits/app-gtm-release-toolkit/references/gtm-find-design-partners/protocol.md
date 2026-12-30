# gtm-find-design-partners — protocol SSOT

## Read first

- [`gtm-fit`](../../skills/gtm-fit/SKILL.md): minimum viable segment, SLIP,
  positioning, and pricing intent. Do not redefine the segment here.
- [`revenue-strategy`](../../../revenue-growth-toolkit/skills/revenue-strategy/SKILL.md):
  AAARRR channel mix. Use it to choose where to source partners; do not repeat
  its channel plan.

## 1. What a design partner is

A committed early user who uses the product regularly, gives structured
feedback, and is expected to convert to paid. Not: a newsletter signup, a
one-off demo, or a friend who is "interested".

## 2. Criteria

Score each prospect 0-2 on:

| Criterion | 0 | 2 |
|---|---|---|
| Urgency of the problem | Nice to have | Costs money/time every week |
| Fit with the segment | Outside | Inside the `gtm-fit` segment |
| Usage commitment | Unknown | Will use it weekly for the pilot |
| Feedback availability | No time | 30 min/week + async notes |
| Conversion capacity | No budget | Budget or clear path to pay |

A design partner needs a score >= 7 and no 0 in urgency or fit. Anything
below is a prospect, not a partner.

## 3. Sourcing channels

Pick 3-4 from the `revenue-strategy` mix, in this order of evidence quality:

1. Warm network: investors, advisors, alumni, past clients.
2. Communities where the segment already asks the problem publicly
   (Slack/Discord/forums, GitHub issues).
3. Outbound with a signal: people who recently wrote about the problem.
4. Events/workshops where the segment gathers.

Build a list of 50-100 names with the signal that qualifies each one.

## 4. Outreach

Short, one ask, no pitch:

```text
Subject: <their problem in their words>

Hi <name>,

I saw <specific signal>. We are building <one line> for <segment>.
Could I have 20 minutes to understand how you handle <problem> today?
I am looking for 3-5 partners to shape it with us.

<name>
```

Rules: one ask per message, no deck in the first touch, follow up once after
3 days, then stop.

## 5. Qualification call (20-30 min)

1. Situation: what do they do today for this problem?
2. Pain: what does it cost them (time, money, risk)?
3. Stack: tools, constraints, decision maker.
4. Success: what would make the pilot a win for them?
5. Commitment: weekly use, feedback time, budget path.

End with an explicit ask: "Would you pilot it for 4-8 weeks with a weekly
check-in?" A vague yes is a no.

## 6. Pilot agreement

One page, signed:

- Scope: what the product does during the pilot (and what it does not).
- Duration: 4-8 weeks.
- Commitments: weekly call, feedback form, a named champion.
- Success criteria defined by the partner, measured by you.
- Commercial terms: free or a symbolic fee with an agreed conversion path.
- Data and confidentiality.

## 7. Feedback cadence

Weekly loop: usage data -> 30-min call -> one prioritized change -> ship or
explain. Track requests in one list with a source per item; close the loop in
the next call ("you asked X, we did Y").

## 8. Conversion to paid

At week 4-6, if the success criteria are on track: present the paid plan
(price from `gtm-fit`), with the pilot discount and a deadline. If it is not
on track, either extend with a new criterion or end the pilot honestly.

## 9. Metrics

| Stage | Count | Definition |
|---|---|---|
| Sourced | | Names on the list |
| Qualified | | Score >= 7 |
| Pilot signed | | Signed agreement |
| Active | | Weekly usage + feedback |
| Converted | | Paid agreement |

Targets for a first cohort: 50 sourced -> 10 qualified -> 5 pilots -> 3
active -> 2 converted. Iterate the segment when conversion is below 1 in 5.

## Done

The loop is done when every pilot has a recorded outcome (converted,
extended, or ended) and the lessons are written into the `gtm-fit` segment.
