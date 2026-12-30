# live2d-rig-from-image — protocol

Tag: `[L2D·IMG]`. Adapted in original text from the pipeline
described by `shino369/live2d-from-image` (MIT): illustration/PSD in,
rigged model out (Cubism 5 `.moc3`, a VTube Studio folder, and a
WebGL preview), with layer registration, calibration, and motion QA.

## When to use

- You have a character illustration (ideally a layered PSD) and need
  a first rigged Live2D model, not a hand-built Cubism project.
- The goal is a loadable model for tracking software (for example
  VTube Studio) or a WebGL preview, produced by an automated
  pipeline instead of manual deformation work.

## When not to use

- The source art is a flat, single-layer image with occluded parts
  (hidden mouth interior, hair over face, hands behind the body):
  separation must be painted by an artist first. See Limits.
- You need production-grade deformers, physics tuning by eye, or
  many bespoke expressions. That human rigging pass is out of
  scope for this skill; this pipeline produces a starting model.
- You only need to inspect or edit an existing model. Use
  `live2d-manage-models` instead.

## Inputs

- Source art: layered PSD (preferred) or a transparent PNG, at the
  resolution the pipeline expects. Confirm exact accepted formats,
  layer-naming rules, and canvas size in the upstream tool's own
  documentation before running it — this protocol does not restate
  unverified constants.
- Layer separation for movable parts: face base, eyes, brows,
  mouth, hair front/back, body, arms, clothing, accessories.
- The upstream pipeline installed in a scratch workspace (never
  inside this repo), plus, for the final export step, whatever
  Cubism/VTube tooling holds the license the export requires.
  Licenses for downstream editors are the operator's problem; this
  skill does not grant them.

## Commands

This scaffold did not execute the upstream pipeline, so exact
flags are **not** asserted here. The operating rule is:

1. Read the installed tool's `--help` (and its README) in the
   scratch workspace.
2. Run its suitability/layer-registration step first, if it has
   one, and fix every reported layer problem before rigging.
3. Run the rig step, then calibration, then the export step for
   `.moc3` plus model folder, then the preview step.
4. Keep stderr visible in logs (`cmd > out.log 2>&1`); never
   discard error output when diagnosing a failed rig.

Any invocation you record in a session log must be copied from the
tool's own help output, not from this protocol.

## Steps

1. **Intake check.** Confirm the PSD layers are named predictably,
   transparency is real (no white-box background), and occluded
   regions the animation will expose are painted (mouth interior,
   neck/shoulders under hair, hands at sleeve ends).
2. **Register layers.** Map each source layer to its rig part.
   Missing or misnamed layers are the most common failure; fix
   naming rather than forcing the rig.
3. **Rig.** Run the pipeline's automatic rigging. Parameters it
   must produce for a usable avatar: head angles (X/Y/Z), eye
   open/close and gaze, brows, mouth open/form, and body sway.
4. **Calibrate.** Align parameter ranges to the character: extreme
   values must not tear seams at jaw, hairline, or shoulders.
5. **Export.** Produce the `.moc3` model plus its folder (the form
   VTube Studio consumes) and the WebGL preview, if the pipeline
   offers it.
6. **Motion QA.** Drive every parameter to its extremes and back;
   watch for clipping, stretched textures, and parts that should
   move independently but do not. Record defects per parameter.
7. **Hand off.** The exported folder is the input to
   `live2d-manage-models` for inspect/validate/lint steps.

## Verification

- The export contains a `.moc3` that a loader accepts (target
  check: it loads in VTube Studio or the WebGL preview without
  missing-texture or missing-part errors).
- Motion QA record exists: each core parameter driven to min/max
  with pass/defect notes.
- Preview renders the face front-on plus both extreme angles
  without seam tears at jaw/hairline/shoulders.
- This scaffold verified none of the above by execution; treat
  the first real run as a smoke test and record its log.

## Limits (honest)

- Automated rigging is a starting point. Expression quality,
  cloth/hair physics feel, and occlusion painting still need an
  artist's eye — the upstream itself flags "what needs a human
  artist" as a separate concern.
- Flat single-layer art cannot be rigged honestly: occluded areas
  do not exist in the source and no pipeline invents them well.
- Exact pipeline flags, layer names, and resolution rules were
  not verified in this scaffold; confirm them from the installed
  tool before the first run.
- Cubism Editor / SDK licensing for commercial export is outside
  this skill. Check the terms that apply to your use.

## License and attribution

Adapted (workflow concepts, original wording) from
`shino369/live2d-from-image`, MIT License, as recorded in the
macro-plan §12.4. Keep the upstream MIT notice with any
redistribution of adapted material. No upstream text or code is
copied in this protocol.
