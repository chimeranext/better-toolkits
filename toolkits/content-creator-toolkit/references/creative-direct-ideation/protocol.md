# creative-direct-ideation — protocol

Attribution (required, CC-BY-4.0): this protocol is adapted from
**Serge Shima — <https://github.com/smixs/creative-director-skill>**
("Creative Director Skill"). Keep this line in any copy or
derivative of this protocol.

## Purpose and when to use

Run a structured creative cycle on a brief: mine a consumer
insight, generate advertising/content concepts with named
methodologies, score them honestly, and refine until the output is
presentation-ready. Use when the user asks for campaign concepts,
content ideas from a brief, an insight for a category, or an
evaluation of an existing idea. Entry is allowed at any phase
(intake-only, insight-only, evaluate-one-idea, full cycle).

This skill is not for media planning or budget allocation,
production management, brand identity or logo design, final copy
polishing, or market-research data collection (upstream's own
not-for list). It produces the idea and its structure; handoff to
production skills (animation, clipping, editing) is a separate step.

## Inputs

- Brief in any format: product or offer, audience, objective,
  constraints, channels, budget range, timeline. In one-shot
  (non-interactive) runs, prefer a structured brief over 500
  characters; upstream notes auto-triggering is unreliable there.
- Desired idea level (Pollard 7-level taxonomy): business, brand,
  tagline, advertising, campaign, non_advertising, execution.
  Classify it in intake when the user does not state it.
- Optional: an existing idea to evaluate, or a known insight to
  ideate from, as the entry point.

## Method summary (original text, adapted)

Five phases. Do not start ideation before an insight statement
exists.

1. **Intake.** Extract the brief DNA (product, audience,
   objectives, constraints) and classify the required idea level.
   Activation test: if the brief mentions activation, stunt, or
   utility, ask whether it still has meaning with the campaign
   removed; yes means non_advertising, no means execution.
2. **Insight.** State one consumer tension in one sentence. Mine
   it with named techniques: jobs-to-be-done, tension spotting,
   "how might we" reframing, abstraction laddering, and Pollard
   insight methods. A brief restated as an insight is a failure;
   return to mining.
3. **Ideation.** Generate 8-12 ideas using at least three methods
   from different groups, named per idea:
   - Structural: SIT/Goldenberg templates, SCAMPER, TRIZ
     principles, morphological analysis.
   - Associative: bisociation, random entry, forced connections,
     synectics.
   - Disruptive/inversion: reverse brainstorming, worst possible
     idea, provocation (PO), lateral thinking.
   Run a tension test on each idea: does it dramatize the insight,
   or is it decoration? Drop decorations and say so.
4. **Evaluate and refine.** Score the top ideas on six weighted
   criteria: originality 0.25, strategic fit 0.20, emotional
   response 0.20, feasibility 0.15, scalability 0.10, simplicity
   0.10. Cross-check with two 1-10 scales (HumanKind, Grey Scale).
   Advanced bar: a score of 9+ overall with human impact 7+;
   emotion tiers gate this (Tier 1 emotions such as plain happy/
   sad/angry cap the score at 6; 9+ requires Tier 3 emotion).
   Originality cap: when three or more well-known campaigns use
   the same mechanic, cap originality at 7/10 and flag the
   saturation instead of claiming novelty. Refine by attacking the
   weakest criterion with a different method; argue against the
   favourite (kill your darlings) before finalizing. Run a short
   pre-mortem: list the three most likely failure modes.
5. **Articulate.** Deliver in one format the user can present:
   one-pager (insight, top concepts with method and pattern named,
   scores, pre-mortem), top-3 shortlist, campaign platform, or a
   quick response for small requests. State honestly when no idea
   reached the bar after refinement passes.

Pattern vocabulary for naming mechanics (P01-P18, upstream):
Format as Idea, Enemy or Conflict, Behavior Inversion, Brand as
Activist, Cultural Hijack, Limitation as Power, Invisible Brand,
Craft as Message, User as Co-Author, Serialization and Ritual,
Absurd as Carrier, Social Experiment, Truth Telling, Product as
Proof, Benefit Hyperbole, Long-form Drama, Design as Idea, Tech
as Canvas.

## Steps

1. Intake: restate brief DNA and idea level; ask one clarifying
   question only when a missing field changes the work.
2. Insight: write the one-sentence tension; name the mining
   technique used.
3. Ideation: produce the idea set, each idea tagged with method,
   pattern (P01-P18), and the tension it dramatizes.
4. Evaluate: publish the score table with weights, the two 1-10
   cross-checks, any originality cap and its reason, and the
   pre-mortem. Iterate at most five passes; then deliver the best
   with an honest assessment.
5. Articulate in the chosen output format and name the suggested
   handoff (script for animation/clipping/editing skills) without
   executing production inside this skill.

## Output verification

- The insight is one sentence naming a human tension, not a
  product claim.
- Every delivered idea names its method and pattern and passes a
  stated tension test.
- Scores show weights and caps; an idea at 9+ shows Tier 3 emotion
  and surviving the kill-your-darlings pass. No score is asserted
  without its criteria.
- The pre-mortem lists concrete failure modes, and the output
  format matches what the user asked for.

## Honest limits and verification status

- Verified in this scaffold (2026-12-15): the phase structure,
  weights, taxonomy levels, pattern names, and not-for list above
  summarize the upstream README (smixs/creative-director-skill,
  macro-plan §12.4) in original words. This protocol vendors no
  part of the upstream 571-case library, cards, or scripts.
- Limits carried over honestly: upstream states its 571 source
  URLs are unverified and 12 cards are low-confidence, so this
  adaptation cannot verify originality empirically. Without the
  user's own case references, apply the saturation cap as a
  caution flag ("known mechanic, novelty unverified"), never as a
  measured claim. Upstream also warns that one-shot CLI invocation
  often answers without consulting the skill; prefer interactive
  or long structured briefs.
- Pending smoke: run one full cycle on a small known brief and
  check the output against the verification list above; record
  the brief, output, and gaps in the change evidence. No sample
  brief was run for this scaffold, and no score in this repo is
  claimed from such a run.

## License and attribution

Upstream: smixs/creative-director-skill by Serge Shima, licensed
CC-BY-4.0. This is an adaptation in original words; keep the
attribution at the top of this protocol (Serge Shima —
https://github.com/smixs/creative-director-skill) in any reuse, per
the upstream LICENSE/NOTICE. No upstream text, case cards, or
scripts are vendored here.
