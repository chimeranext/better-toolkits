# funnel-analyze-dropoff — protocol

Version 1.0. Date: 2026-12-22.

## Purpose

Measure the real conversion of every step, rank the bottlenecks by the value
they lose, and write the diagnostic questions for each drop. It reads data; it
does not guess.

## Use when

- The funnel runs and someone asks where users leave.
- A drop is suspected but not quantified.
- Before choosing the next experiment.

## Data sources

| Source | Skill | Use |
|---|---|---|
| GA4 | `ga4-report-analytics` | sessions, events, conversions per step |
| PostHog | the PostHog MCP or its API | funnels, breakdowns, session events |
| Funnel map | `funnel-map-journey` | expected ranges and step names |

Rules:

- One source per table. If two sources disagree, show both and say why they
  can (different attribution, different window).
- Same period and same segment in every row.
- Exclude internal traffic and bots when the source allows it. Say when it
  does not.

## Method

1. **Define the step events** from the map. One event per edge, exact name, and
   the owner who can change it.
2. **Pull the counts** per step for the period: visitors in, users converted.
3. **Compute**: step CVR = converted / entered; cumulative CVR = product of
   step CVRs; and the exit count per step.
4. **Compare with the map's expected range**. Flag `below`, `inside`, `above`.
5. **Rank by lost value**, not by the smallest percentage:

```text
lost_value(step) = (expected_cvr − actual_cvr) × entered × value_per_buyer
value_per_buyer  = AOV × margin (+ upsell contribution)
```

6. **Segment** the worst 1–2 steps: device, source/medium, new vs returning,
   country. Report only segments with `n ≥ 100`; otherwise say "insufficient n".
7. **Write the diagnostic questions** per step type:

| Step type | Questions |
|---|---|
| Landing/opt-in | Does the headline match the ad? Load time? Form fields? Is the offer clear? |
| Webinar registration | Is the date/time visible? Timezone? Reminder promise? |
| Sales page | Proof, price, guarantee, objections? Section exit order? |
| Order form | Payment methods? Errors? Steps in checkout? |
| Upsell | Relevance to the purchase? Price jump? |
| Email branch | Open vs click vs delivery? Subject vs body? |

8. **Choose one experiment** for the top bottleneck: hypothesis, metric,
   minimum detectable effect, and the sample it needs.

## Output template

```markdown
# Funnel drop-off: <funnel> · <period>

## Steps measured
| # | Step | Event | Entered | Converted | Step CVR | Expected | Flag | Cum CVR |

## Ranked bottlenecks
| Rank | Step | Gap (pp) | Lost value | Segments worse | Diagnostic questions |

## Segments
| Step | Segment | n | CVR | Note |

## Next experiment
- Hypothesis:
- Metric and MDE:
- Sample needed:

## Caveats
<missing events, bots not excluded, source disagreement, small n>
```

## Quality rules

- Report `n` next to every rate. A rate without n is not evidence.
- No causal claim from a segment difference. It is a hypothesis.
- Do not compare periods with different traffic mixes without saying so.
- Never paste personal data from session replays.

## Worked example (shape)

Opt-in step: 4,000 entered, 800 converted → 20% (expected 20–40%, flag
`below`). If the value per buyer is 100 and the expected rate is 30%, the gap
is 10 pp × 4,000 entered × 100 = 40,000 of lost value potential, which ranks it
above a later step with a smaller absolute loss.

## References (read 2026-12-22)

- Growth-onomics, "9 Tools for Marketing Funnel Visualization" (drop-off and
  tracking features).
- Venture Harbour, "Top 7 Funnel Mapping Tools…" (funnel analytics).
