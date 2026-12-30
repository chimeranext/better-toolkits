# photocraft-edit-photo — protocol

## Purpose and when to use

Edit images with PhotoCraft, an open-source layered image editor
with real PSD round-tripping, driven by an agent through its CLI
or MCP. Use when the user asks to retouch a photo, apply a graded
look, build or adjust layers/masks/type, batch-process a folder of
images, or deliver an edited PSD/PNG/JPEG. This is the
`[CRF·IMG]` operator skill.

## Inputs

- Source image or PSD file. Work on a copy; the original stays
  untouched unless the user explicitly confirms an overwrite.
- Edit intent: adjustments (levels, curves, vibrance, hue), masks
  or selections, filters, type/text, crop/resize, and the delivery
  format (layered PSD, flat PNG/JPEG with quality and scale).
- For batch work: an actions JSON file, an input folder, and a
  separate output folder.

## Tool surface (documented upstream only)

PhotoCraft (storytold/photocraft) runs one command registry
behind the UI, CLI, JSON control channel, and MCP server.
Documented examples:

```bash
# Headless: open, edit, save
photocraft-cli run wave.psd \
  --cmd filter.sharpen.smartSharpen --params '{"amount":80}' \
  --cmd layer.newAdjustmentLayer.curves \
    --params '{"points":[[0,0],[64,48],[192,212],[255,255]]}' \
  --out wave-final.png

# Apply one action list to a folder of images
photocraft-cli batch --actions grade.json --in ./raw --out ./graded

# Agent control over MCP (headless, or bridged to the running app)
photocraft-cli mcp
```

Rules from the upstream surface:

- Run `photocraft-cli <subcommand> --help` (for example
  `photocraft-cli batch --help`) before composing commands. Use
  only command ids and parameter shapes the installed binary
  documents; do not invent ids.
- AppImage installs expose the CLI via `--cli` (for example
  `--cli --help`, `--cli mcp`); a `photocraft-cli` symlink selects
  CLI mode.
- Prefer non-destructive adjustment layers over direct pixel
  filters when the delivery must stay editable, matching the
  app's own model (original pixels stay unchanged).

## Steps

1. Verify the binary resolves (`photocraft-cli` on PATH or the
   `--cli` form of the user's install) and read the `--help` of
   the subcommand you will use.
2. Copy the source into a work area. Open the copy; confirm
   dimensions, color mode/depth, and layer structure when the
   source is a PSD.
3. Apply edits headless with `run` (one `--cmd`/`--params` pair per
   operation) or interactively bridged over MCP. Keep edits
   ordered: crop/resize decisions first, then adjustments, then
   local masks/filters, then type.
4. For batch: first run the actions file on one sample image,
   inspect it, and only then run `batch` over the folder into a
   separate output directory.
5. Export flat delivery (`--out` PNG/JPEG with the chosen quality
   and scale) or save a layered copy (PSD) when editability is
   required. Never overwrite the user's original without explicit
   confirmation naming the exact path.
6. Verify the exported files (below) and report source, commands
   used, and output paths.

## Output verification

- The exported file exists and opens outside PhotoCraft (image
  readers such as `ffprobe`/`file` plus a normal image view).
  Record pixel dimensions and format; confirm they match the
  request (including any scale factor).
- View the actual exported pixels, not only a UI preview: the
  requested adjustment is visible, masks affect only the intended
  region, and no unintended crop or transparency broke the image.
- For layered delivery, re-open the saved PSD copy and confirm
  layers/adjustments are still present and editable.

## Honest limits and verification status

- Verified in this scaffold (2026-12-15): the `run`/`batch`/`mcp`
  surface, `--help` discovery rule, and non-destructive model
  above are from the storytold/photocraft README and macro-plan
  §12.5. No binary was run here: `photocraft-cli` is not on PATH
  in the scaffold environment. Per §12.5, upstream source review
  (Getty/skills, 2026-10-12) was not execution and is not
  upgraded here.
- Upstream status is early alpha: upstream states it is not yet a
  Photoshop replacement for daily professional work, with gaps in
  AI/generative features, some missing tools, advanced typography
  and pro workflows, and plug-in compatibility. Linux/Wayland
  caveats are documented upstream (X11 fallback for some flows);
  check the installed build's notices on that host.
- Pending smoke: install `photocraft-cli`, run one documented
  `run` edit on a copy of a small PSD/PNG, export PNG, verify the
  file and pixels as above, and record binary version, exact
  commands, exit codes, and output paths in the change evidence
  before claiming this skill covered.

## License and attribution

Upstream: storytold/photocraft, dual-licensed MIT **or**
Apache-2.0 at the user's option. This skill chooses Apache-2.0
for any material adapted from upstream and keeps the upstream
notice with it; no upstream code is vendored in this repo, and
the tool is operated externally via its CLI/MCP. Bundled fonts
and assets in upstream builds keep their own licenses (upstream
ATTRIBUTION.md); the ArtCraft name and logos are trademarks, not
covered by the code license.
