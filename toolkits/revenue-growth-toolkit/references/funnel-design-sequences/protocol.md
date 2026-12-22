# funnel-design-sequences — protocol

Version 1.0. Date: 2026-12-22.

## Purpose

Design the email and SMS sequences that hang from each branch of the funnel
map: triggers, cadence, copy outlines, suppression rules, and one KPI per
message. The sequence is part of the funnel, not an afterthought.

## Use when

- A funnel map has nurture, reminder, or post-purchase branches.
- The user asks for an email or SMS sequence.
- An existing sequence must be audited against the map.

## Inputs

Required:

- The funnel map (`funnel-map-journey`) with branch conditions.
- The offer ladder and prices.
- The audience and their awareness level.
- Sending platform (Buffer, Hootsuite, Metricool, or a CRM) and consent status.

Optional:

- Past open/click data.
- Brand voice guide.

## Sequence types

| Sequence | Trigger | Goal |
|---|---|---|
| Welcome / thank-you | opt-in | deliver the promise, set expectations |
| Nurture | opt-in without purchase | teach, build trust, handle objections |
| Offer launch | sales window | present the offer, create a decision |
| Reminder | webinar or deadline | reduce no-show or deadline miss |
| Abandonment | started checkout, no purchase | remove the friction that stopped it |
| Post-purchase / upsell | purchase | deliver, onboard, offer the next step |

## Method

1. **Start from the map branch.** Each branch has a trigger and an exit. Write
   the trigger as an event ("subscribed", "registered", "checkout started").
2. **Set the goal per message.** One goal, one CTA. If a message has two CTAs,
   split it.
3. **Choose the cadence.** Day offsets from the trigger. Space for value, not
   for pressure. Example: D0 thank-you, D1 value, D3 story, D5 objections,
   D7 offer, D9 FAQ, D11 last call.
4. **Write the outline** per message: subject line, hook (first line), 2–4
   value paragraphs, one CTA, and the P.S. when it adds something.
5. **Add conditions and suppression.** Opened → skip the resend. Clicked →
   move to the offer. Buyer → leave launch sequences. One branch per condition.
6. **SMS only when time-sensitive**: reminders and abandoned checkout. Short,
   identified sender, an opt-out.
7. **Set one KPI per message**: open rate, click rate, reply, or conversion.
   Define the success threshold before sending.
8. **Compliance**: explicit consent, unsubscribe in every email, quiet hours
   for SMS, no fake urgency.

## Output template

```markdown
# Sequences: <funnel> · <segment>

## Branch: <trigger> → <exit>
| Day | Channel | Trigger/condition | Goal | Subject | Outline | CTA | KPI |

## Suppressions
- <buyer leaves the launch sequence>

## Compliance
- Consent source: <where it was collected>
- Unsubscribe: <mechanism>
- SMS: <opt-out, quiet hours>

## Review
- After <n> days: which KPI, which threshold.
```

## Quality rules

- One goal and one CTA per message.
- Subject lines honest about the content. No clickbait that the body does not
  deliver.
- No countdown timers that reset.
- Personalization only with data you have. Never invent a person's name.
- Sequence copy is a draft for a human to approve before sending.

## Worked example (shape)

Opt-in → thank-you (D0, deliver the lead magnet), value (D1), story (D3),
objection (D5), offer (D7), FAQ (D9), last call (D11). Suppression: buyer exits
at any point. SMS only for webinar reminders (T-24h, T-1h) with opt-out.
KPI: D7 message click rate ≥ 3%.

## References (read 2026-12-22)

- Venture Harbour, "Top 7 Funnel Mapping Tools…" (touchpoints and channels).
- Growth-onomics, "9 Tools for Marketing Funnel Visualization".
