# vtuber-produce-shows — protocol

Tag: `[VTB·SKL]`. Original production frame built from the five
areas named by Alive article 9151, "Top 5 Essential Skills for
VTubers": speaking/communication, streaming (setup and operation),
video editing, planning, and copyright/guidelines (macro-plan
§12.4). The article's text is **not** copied; this protocol is an
independent checklist derived from those five area names.

## When to use

- You are setting up or leveling up a VTuber show/channel and need
  one production frame that covers performer, setup, post, plan,
  and rights — before drilling into a single skill.
- A recurring show needs a producer pass: what to practice, what
  gear/OBS state to verify, what the edit handoff must contain,
  how the calendar works, and what may not be used on stream.
- You are assigning the other skills of this toolkit into a show
  production flow.

## When not to use

- You need one concrete operation (rig the model, fix scenes,
  write today's rundown). Use the dedicated skill:
  `live2d-rig-from-image`, `live2d-manage-models`,
  `obs-design-scenes`, `livestream-plan-stage`.
- You need legal advice on a specific copyright question. This
  protocol teaches operational caution, not law; a rights holder
  or lawyer answers the specific case.
- You need editing tool-operation. Editing craft lives in
  `content-creator-toolkit` `[CON]`; here editing is a handoff
  contract only.

## Inputs

- Show definition (from `livestream-plan-stage`): format, cadence,
  host persona, topics.
- Current state per area: voice/performer practice record,
  streaming setup inventory (microphone, camera/tracking, OBS
  scenes, network), previous ISO recordings + transcripts.
- Rights inventory: music, images, clips, game content, and guest
  material the show intends to use, each with its license/source.

## Commands

Producer-frame protocol: its commands are checklist passes and
drill assignments, executed with ordinary documentation and the
sibling skills of this toolkit. No external binary is invoked by
this skill. Each pass ends in a written artifact (checklist state,
drill log, handoff manifest, rights list) that a reviewer can
inspect.

## Steps

### 1. Speaking (performer)

- Warm-up routine before every session (voice, pacing, energy).
- Weekly drill log: one recorded segment reviewed for pace,
  filler words, mic discipline, and dead air while reading chat.
- Persona consistency: the character's voice rules written down
  (register, catchphrases budget, taboo topics), so any operator
  produces the same show.

### 2. Streaming (setup and operation)

- Pre-flight per session: microphone checked by recording,
  tracking calibrated, OBS scenes walked (`obs-design-scenes`),
  test recording made and played back (never first-broadcast a
  new setup).
- Network sanity: a short local test recording plus, if the host
  chooses, the platform's own bandwidth test — results logged.
- Run-of-show discipline from `livestream-plan-stage`; the
  broadcast remains human-native.

### 3. Editing (handoff contract only)

- Every stream leaves behind: ISO recording per source plus a
  transcript (the `[VTU]` -> `[CON]` handoff pair).
- Producer writes the repurpose brief: timestamped candidate
  moments, chapter list, quote picks, thumbnail text candidates.
- Actual cutting, captioning, and vertical packaging happen in
  `[CON]`; this skill defines what "done" means at the handoff.

### 4. Planning (calendar and production)

- Fixed cadence with a visible calendar; each episode planned
  with `livestream-plan-stage` at least one rehearsal ahead.
- Production roles named per episode: host/performer, OBS
  operator, chat moderator, producer (this frame's owner).
- Retro after each show: deviations vs rundown, one improvement
  carried into the next plan (small, specific, owned).

### 5. Copyright and guidelines (operational caution)

- Rights inventory maintained per asset (music, B-roll, images,
  game/IP content, guest contributions) with source and scope of
  use recorded before the stream, not after a strike.
- Platform guidelines checked per platform the show airs on
  (content categories, disclosure rules for sponsorships,
  misleading-claims care in titles/thumbnails).
- Consent: guests and chat contributors used in repurposed clips
  are covered by the stream's stated terms or explicit permission;
  the producer verifies before the `[CON]` handoff ships clips.
- Takedown/incident path written down: who acts, where the
  recording/assets live, and how the show pauses a segment.

## Verification

- Drill log exists and shows reviewed recordings, not intentions.
- Pre-flight artifact per session: test recording played back,
  scenes walked, levels sane.
- Handoff manifest per stream: ISO files + transcript listed,
  repurpose brief with timestamps delivered to `[CON]`.
- Rights inventory covers every non-original asset used or
  planned; unknowns are marked unknown, never assumed-clean.
- Retro note per show with one owned improvement.
- This scaffold produced the frame only; no show was produced,
  rehearsed, or broadcast under it. First-use evidence (drill
  log, pre-flight artifact, handoff manifest) is the smoke.

## Limits (honest)

- A producer frame does not create talent, audience, or rights.
  It sequences practice, setup checks, handoffs, planning, and
  rights hygiene so gaps become visible early.
- Copyright here is operational hygiene (inventory, consent,
  guidelines checks), not legal advice and not a clearance
  service. Jurisdiction and platform specifics change; verify
  against current platform terms and, for real cases, counsel.
- Editing depth deliberately lives in `[CON]`. If this protocol
  starts prescribing editor operations, it has crossed the
  toolkit boundary and should be cut back to the handoff.
- Area weight differs per show: a music show leans on rights and
  audio, a gaming show on capture/OBS. The frame orders the five
  areas; the producer weights them.

## License and attribution

Original protocol. Formative source: Alive Project article 9151,
"Top 5 Essential Skills for VTubers" (alive-project.com), as
recorded in macro-plan §12.4 — only its five area names inform
this frame; no article text, structure of prose, or examples are
copied. No upstream license applies to this original text beyond
this repo's own BSL-1.1 terms.
