# live2d-manage-models — protocol

Tag: `[L2D·OPS]`. Operates the HKUDS cli-anything-live2d harness
(Apache-2.0) recorded in the macro-plan §12.4: a 42-command CLI
surface over Live2D models (inspect / validate / motions /
textures / physics / moc3 / params groups). This skill adopts the
CLI-harness pattern; the harness itself is an external tool, not
vendored here.

## When to use

- A Live2D model folder (`.moc3`, textures, motions, physics,
  parameter definitions) exists and you need to inspect it,
  validate its integrity, or fix it without opening a GUI editor.
- You rigged a model with `live2d-rig-from-image` and need the
  inspect → validate → lint pass before loading it in tracking
  software.
- You need scripted, repeatable checks across model revisions.

## When not to use

- There is no model yet. Rig one first (`live2d-rig-from-image`).
- You need to paint deformers or redraw artwork. A CLI harness
  edits model data (params, motions, physics values, texture
  references); it does not replace the art/rig editor.
- The harness is not installed. Installing and pinning it is a
  prerequisite step, not something this protocol fakes.

## Inputs

- A model folder with its `.moc3`, texture images, motion files,
  physics file, and parameter/expression definitions.
- The installed cli-anything-live2d harness (or the upstream
  CLI-Anything Live2D agent skill that drives it), in a scratch
  workspace outside this repo.
- A write target: work on a copy first. Model edits are easy to
  make and hard to undo without version control on the folder.

## Commands

Command groups verified at group level by §12.4 (42 commands
total): **inspect, validate, motions, textures, physics, moc3,
params**, plus edit/lint/deploy-style operations described in
Fase 4. Exact subcommand names and flags were not verified in
this scaffold. Operating rule:

1. List the installed harness's commands from its own help/skill
   file and pin that list in the session log.
2. Run read-only groups first (inspect, validate, lint-style
   checks). Only after they pass, run edit groups.
3. Keep stderr visible (`cmd > out.log 2>&1`) and treat a nonzero
   exit as a stop, not as noise.
4. Deploy/publish-style commands run only against a validated
   copy, after a human confirms the target folder.

## Steps

1. **Copy and inventory.** Copy the model folder to a work area;
   list its files (.moc3, textures, motions, physics, params).
   Note anything missing before touching content.
2. **Inspect.** Dump the model's structure: parameters and their
   ranges, motions, texture set, physics groups. Save the dump;
   it is the baseline every later edit is compared against.
3. **Validate.** Run the harness validation checks. Fix reported
   integrity problems (broken references, out-of-range params,
   missing textures) before any cosmetic edit.
4. **Edit (scoped).** One concern per pass: adjust a parameter
   range, fix a motion binding, correct a physics value, or swap
   a texture reference. Re-inspect after each pass and diff
   against the baseline dump.
5. **Lint.** Run the lint-style checks over the edited model.
   A clean lint is required before deploy, not optional.
6. **Deploy.** Copy the validated folder to its runtime location
   (for example the VTube Studio models folder). Keep the
   pre-edit copy until the deployed model is smoke-loaded.

## Verification

- Inspect dump exists and matches the folder contents.
- Validate and lint runs exit 0 on the final folder; logs kept.
- The deployed `.moc3` loads in its target runtime (tracking app
  or WebGL preview) with all motions/textures resolving.
- Diff between baseline dump and final dump shows only the
  intended edits.
- This scaffold executed none of these against a real model;
  declare the first real run a smoke test with its log attached.

## Limits (honest)

- The 42-command count and group names come from §12.4's reading
  of the upstream skill file; subcommand spelling and flag details
  must be confirmed from the installed harness. Do not invent
  flags from this protocol.
- Broader CLI-Anything generated harnesses can lag the underlying
  GUI app's format version. If validation rejects a newer model
  format, that is a harness limitation to record, not a model
  defect to "fix" by downgrading blindly.
- No model editing skill replaces loading the model in its real
  runtime. Static validation passing is necessary, not sufficient.

## License and attribution

Operates `HKUDS/CLI-Anything` (Apache-2.0 as recorded in
macro-plan §12.4), specifically its cli-anything-live2d surface.
Adoption is by operation and pattern (original protocol text
here); keep the upstream Apache-2.0 notice with any redistribution
of adapted material. No upstream code is vendored in this toolkit.
