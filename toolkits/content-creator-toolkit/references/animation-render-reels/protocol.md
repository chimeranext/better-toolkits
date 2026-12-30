# animation-render-reels — protocol

## Purpose and when to use

Render a finished vertical animation reel from a one-line idea,
with no footage and no editing app session. Use when the user asks
for an animated reel, a styled explainer short, or "make an
animation of X" in one of the upstream looks (PS2 game scene,
Sims cut-away house, blocky game world, paper-collage explainer,
flat-vector space, and the rest of the style set). This is the
`[CON·ANI]` skill adapted from
artemnovitckii/claude-animation-skills.

## Inputs

- One-line idea (subject and action), on-screen words or numbers,
  and target duration. Voiceover text only for the two
  voice-driven styles (stick-figure, zach-3d-films).
- Style choice (see table). If the user does not pick, choose by
  subject: game scene -> ps2/sims/roblox/minecraft; explainer ->
  vox/kurzgesagt/breakdown/graph; mood piece -> anthropic/dan-koe/
  minimalistic-graphics; route or place -> map-route.
- Output destination folder for the mp4 and its contact sheet.

## Tool surface (documented upstream only)

Upstream quick skills follow one documented build path:
`spec.json -> template.html -> HyperFrames -> mp4`, rendering
1080x1920 at 30 fps with no sound, plus a contact sheet with the
Instagram safe area marked. Two documented routes produce it:

- Route A (upstream install): clone
  `artemnovitckii/claude-animation-skills` outside this repo, run
  `./install.sh` (needs macOS or Linux, ffmpeg, Node.js 18+,
  Python 3.9+), then invoke the style skill by name with the idea
  (for example `/ps2 grandma outruns the cops`). Voice styles need
  the one-time `./install.sh --voice` setup upstream.
- Route B (installed HyperFrames skills): build the composition
  with the `hyperframes-*` skills already cataloged in the
  environment (core/animation/cli), keeping the same spec ->
  template -> render -> contact-sheet discipline and output spec.

Do not vendor upstream templates, kits, fonts, or engines into
this repo. Style names describe looks only: upstream includes no
game files, logos, or footage of the named brands and is not
affiliated with them. Keep asset use generic (no copied logos,
characters, or trademarked art) unless the user supplies their own
licensed assets.

## Style set (upstream names)

ps2, sims, roblox, anthropic, vox, low-poly, minecraft,
zach-3d-films (also `/zach-d-films`), kurzgesagt, dan-koe,
stick-figure, map-route, breakdown, graph, minimalistic-graphics.
The macro-plan counts 16 styles; the current upstream README table
lists the 15 names above plus the zach alias. Upstream render
times: 2D styles about 10 seconds, 3D styles about 1.5-2.5
minutes, on the upstream author's machine class.

## Steps

1. Restate the idea as: style, subject, action, on-screen text,
   duration. Confirm the style with the user when two styles fit.
2. Choose Route A or B. Route A needs the external clone installed
   first; Route B needs a `hyperframes` executable available. If
   neither is available, stop and say which prerequisite is missing
   instead of simulating a render.
3. Write the spec (scene beats, text, timing) before rendering.
   For a user's own story, keep the style's kit of parts and write
   a new scene; plan on a few rounds, as upstream warns.
4. Render the mp4 and contact sheet to the destination folder.
   Voice styles additionally need script, voiceover, and timed
   captions before the render; treat them as a working session.
5. Inspect the contact sheet and at least the first and last
   frames. Check the safe area (no key text under platform UI),
   spelling of on-screen words, and that the action reads without
   sound.
6. Deliver the mp4 path, the contact sheet path, the style used,
   and the route used. Note any deviation from the requested idea.

## Output verification

- The mp4 exists and `ffprobe` reports 1080x1920, about 30 fps,
  and the expected duration (silent for quick styles).
- The contact sheet exists and was actually looked at: frames show
  the intended subject, text fits the safe area, and the final
  frame is a deliberate end state, not a cut-off render.
- No brand logo, character, or footage from a named franchise
  appears unless the user supplied it.

## Honest limits and verification status

- Verified in this scaffold (2026-12-15): style list, build path,
  output spec, prerequisites, and install routes above are from
  the upstream README and macro-plan §12.4. No render was produced
  for this change: `hyperframes` is not on PATH in the scaffold
  environment (`ffmpeg` is present, but ffmpeg alone does not run
  the documented HyperFrames build path).
- Pending smoke: install one route, render the smallest 2D style
  (for example graph or minimalistic-graphics) from a one-line
  idea, verify mp4 + contact sheet as above, and record command,
  exit code, and output paths in the change evidence. Voice styles
  stay pending until their one-time voice setup runs.

## License and attribution

Upstream: artemnovitckii/claude-animation-skills, MIT license
(Artem Novitckii). HyperFrames, three.js, Playwright, Kokoro, and
Parakeet/sherpa-onnx are upstream's separate dependencies with
their own licenses; bundled fonts upstream are SIL Open Font
License 1.1. This protocol adapts the style specs as original tool
instructions and vendors no upstream code, templates, or assets.
