# /workbook-generate — protocol SSOT

Harness-agnostic body. Thin entry: `commands/workbook-generate.md`.

---

# Workbook Generate

You are generating a **standalone interactive workbook** — a single,
self-contained HTML file that renders a course's **text classes** (`text-*.md`)
as an interactive explainer. The default flow is a **navigable document chunked
by module** ("lesson"): one module shows at a time, switched from a table of
contents (a sticky sidebar on desktop, a collapsible "Contents" menu on mobile)
— the Articulate-Rise lesson model, not one endless scroll. A **stepped**
(one-screen-at-a-time) flow is also available for screen-recording.

This is the student-facing sibling of `course-visualize` (instructor analytics
view). It is distinct from `slides-generate`, which turns a **video brief** into
a deck. Workbooks consume the **reading classes**, not video briefs.

Read the design system first:
`${CLAUDE_PLUGIN_ROOT}/skills/workbook-generate/SKILL.md` — it defines the
component kit, the content-shape -> component mapping rules, the accessibility
contract, and the spec-consumption + graceful-degrade rules.

**Arguments format**: `{course-slug} [--scope course|module] [--module {module-slug}]`
- `course-slug`: the course to render. Resolved against the consumer's content
  layout (e.g. `content/courses/{course-slug}/` in a chimera-academy-shaped repo).
- `--scope`: `course` (default) emits one workbook over all modules; `module`
  emits one workbook for a single module (requires `--module`).
- `--module`: the module slug, when `--scope module`.

## Phase 1 — Resolve the consumer spec (brand + structural vocabulary)

The workbook's palette, typography, voice, scroll behaviour, step patterns, and
component catalog come from the consumer's `instruction-bundle-spec.yaml`.
Resolve it in this order:

1. **Sibling-repo path first**: `../{consumer}/instruction-bundle-spec.yaml`
   (e.g. `../chimera-academy/instruction-bundle-spec.yaml`).
2. **Remote raw fallback** (5s timeout): the consumer's documented raw URL
   (e.g. `https://raw.githubusercontent.com/chimeranext/chimera-academy/main/instruction-bundle-spec.yaml`).
3. **Graceful degrade**: if neither resolves, continue with **neutral defaults**
   (system-ui typography, a single monochrome accent, a generic stepped layout)
   and emit a **visible WARNING** — both to the user and as an HTML comment at
   the top of the generated file. Never crash, and never silently behave as if
   the spec had requested neutral defaults.

**Validate before generating** (fail fast with a path-pointing error) that the
resolved spec has: `design.palette.accent`, `design.typography.family.body`,
and `workbooks.step_patterns`. Read:
- `design` -> palette / typography / voice / spacing / components.
- `workbooks.scroll_behavior`, `workbooks.animation`, `workbooks.step_patterns`.
- `workbooks.components` (OPTIONAL) -> **consumer overrides on top of IDT's
  built-in component library**. The canonical catalog ships in IDT base (this
  command's skill + the base template) and is voice-neutral — the consumer spec
  is NOT the source of the library. When present, this key lets a consumer
  enable/disable components, set options, or opt into stretch-tier components.
  **When absent, use IDT's full built-in catalog with sensible defaults** — the
  workbook is fully rich, not plainer. The library lives in IDT; only brand
  theming and thin preferences live in the consumer spec.

## Phase 2 — Discover & order the course content

1. Locate the course root (e.g. `content/courses/{course-slug}/`).
2. Enumerate modules (e.g. `module-NN-*/`) and order them by their numeric
   prefix.
3. Within each module's `classes/` directory, collect every **`text-*.md`**
   reading. Order them by the `order` frontmatter field (fall back to the
   filename's numeric prefix).
4. For `--scope module`, restrict to the named module only.
5. Note sibling artifacts for cross-reference (do NOT embed them):
   - `quiz-*.md` -> fold in as module **checkpoints** (see Phase 3).
   - `video-*.md`, `slides-*.html`, `challenge-*.md` -> may be **referenced**
     with a symbolic ref / link, never embedded (video embedding is out of
     scope).
6. Read each reading's frontmatter (`title`, `order`, `duration_min`, `module`,
   `course`, `tags`) and body (H1 -> H2 -> H3, lists, tables, code, prose).

## Phase 2.5 — Execution strategy (linear vs. per-module fan-out)

Choose how to compose the workbook based on course size:

- **Small course** (≈ 2 modules or fewer, or little total reading) — compose
  **linearly** in this session (Phases 3–4 inline). Simplest; no drift risk.
- **Larger course** — **fan out**: dispatch one
  `${CLAUDE_PLUGIN_ROOT}/agents/workbook-module-composer.md` subagent **per
  module, in parallel** (via the standard Task/Agent tool). This keeps each
  agent's context focused on one module, handles big courses without exhausting
  the window, and tends to vary visualizations across modules. This uses
  ordinary subagents — **NOT** any session-specific orchestration tool — so the
  command stays portable across consumer installs.

When fanning out, pass each composer: `module_index` (its 1-based position, used
as the `m{N}-` ID namespace), `module_path`, the ordered `text_classes` list,
`module_title`, the resolved `design` tokens + enabled `components`, and any
`sibling_artifacts`. Each returns a **MANIFEST + a namespaced `.wb-module`
FRAGMENT** per that agent's output contract — not a full HTML. Collect all
fragments + manifests for Phase 4 assembly.

Both paths produce the same thing — composed module chunks. Phase 3 is the
composition ruleset (applied inline when linear, or by each composer when fanned
out); Phase 4 assembles.

## Phase 3 — Map content to components

These rules govern composing **each module's chunk** — applied inline (linear)
or by each `workbook-module-composer` subagent (fan-out). Apply the
**content-shape -> component mapping** from the skill. Summary:

- Course -> module **chapters** + a **table of contents** + course **progress**.
- Each reading -> a run of steps in its module chapter; each `H2` -> a **step**;
  open a step with a one-line **lede** when it helps frame the section.
- Tables -> **comparison diagram** / **tabs** / **chart** (by intent).
- Ordered process lists -> **flow diagram** / stepper.
- Fenced code -> **annotated code block** (highlight tokens by role: `kw`/`str`/`num`/`fn`/`cmt`).
- Load-bearing sentence -> **statement / callout**; a memorable/authoritative line -> **quote**.
- A value that's one side of a split (e.g. a probability, P(1) vs P(0)) -> a
  **knob** with the `is-split` two-color bar so the viz matches the caption.
- Optional depth -> **accordion**; parallel alternatives -> **tabs**.
- End of each major section -> an optional **predict-and-reveal** self-check
  (think first, then reveal the answer — not a graded quiz); `quiz-*.md` ->
  predict-and-reveal checks.
- A tuned parameter / reflection / topic to go deeper -> an **export /
  copy-as-prompt** so it leaves the page for Claude or a mentor.
- Course intro -> **hero**; course end -> **recap** + **completion event**.

Interactivity must either teach by being *felt* (knobs, diagrams, reveals) or
*close the loop* (export). Never add a widget that captures an answer and does
nothing with it — V1 persists nothing.

These mappings are **heuristics, not a lookup table** — pick the representation
that best illuminates each concept and **vary across the course** (don't render
the same component for every section). Honour the consumer spec's
`workbooks.components` toggles, but the kit is a **floor, not a ceiling**: when a
concept needs a visualization the kit lacks, **author it directly** (inline
SVG/CSS within the design tokens + a11y contract). Reserve the "compose from the
tested kit" discipline for fragile *stateful JS* — static/SVG/CSS creativity is
encouraged. Interactivity must earn its place; prefer one well-chosen block per
concept over decorative ones. See the skill's "Invariant frame vs. creative
payload" and "The kit is a floor, not a ceiling".

## Phase 4 — Generate the standalone HTML

1. Start from the base template:
   `${CLAUDE_PLUGIN_ROOT}/assets/templates/workbook/workbook-base.html`. It
   ships the full CSS runtime, the vanilla-JS flow / progress / disclosure /
   knob / export engine, and example markup for every component.
2. Inline the resolved `design` palette/typography as the template's CSS custom
   properties (`:root` variables). Under graceful-degrade, keep the neutral
   defaults already in the template.
3. Replace the content region between the WORKBOOK CONTENT markers with the
   composed module chunks, in module order. **If you fanned out (Phase 2.5):**
   drop in each composer's `FRAGMENT` verbatim, ordered by `module_index`;
   verify every `id` is `m{N}-`-namespaced and **globally unique** across
   fragments (fix or re-request any collision); the composers deliberately omit
   the TOC, progress bar, and module footers — **you own those** and build them
   here (the omitted module footer is why the "Module N of M" arc stays correct
   at assembly). Build the `.wb-nav` table of contents from the `MANIFEST`s
   (module links `#mod-{N}` + step links `#m{N}-step-{k}`).
4. Honour `workbooks.scroll_behavior` — `doc` (navigable, module-chunked;
   **default**) or `stepped` (one screen at a time) — and `workbooks.animation`
   (enter transition + `prefers-reduced-motion`). In `doc` mode the TOC is a
   sticky sidebar on desktop and a collapsible "Contents" menu on mobile; each
   module ends with an **arc indicator** ("Module N of M") + a **forward-hook**
   Next control. The hook's teaser line is a **voice slot** — leave it empty in
   the base draft; the consumer overlay fills it with momentum copy.
5. Enforce the **standalone contract**: no external `<script>`, no CDN runtime
   deps; fonts via a Google Fonts `<link>` with `system-ui` fallback; design CSS
   inlined; any image inlined or relative.
6. Enforce the **accessibility contract**: `role="region"` + `aria-label` per
   step, `<nav>` for the TOC, `role="progressbar"` with `aria-valuenow`,
   keyboard advance (Enter / arrows), reduced-motion support, AA contrast,
   state conveyed by text + icon (not color alone).
7. **State is in-memory only** — wire the completion event as a fire-only hook;
   do NOT add `localStorage`, `postMessage`, or any persistence.

## Phase 4.5 — Variety / fit self-check (before saving)

Before writing the file, review the draft against monotony — the goal is a
workbook tailored to *this* course, not a template fill:

- Would **two different courses** produce visibly different workbooks, or the
  same shell with the text swapped? If the latter, rework the weakest sections.
- Did you **default to the same component** for every section of a given type
  (e.g. every comparison rendered identically)? Vary the representation.
- Is each visualization the **best for its concept**, or just the easy mapping?
  If a concept would be clearer as a bespoke inline-SVG figure the kit doesn't
  have, author it (within the design tokens + a11y contract).
- Did interactivity **earn its place**, or is it decorative?

This is a quality pass on the *creative payload* only — the invariant frame
(brand, accessibility, navigation, standalone rules) stays exactly as generated.

## Phase 5 — Save & report

1. **Save**:
   - `--scope course` (default): `content/courses/{course-slug}/workbook-{course-slug}.html`
   - `--scope module`: `workbook-{module-slug}.html` under the module directory
   (other consumers may use their own content layout — follow theirs.)
2. **Report** to the user:
   - Course + module count + total readings rendered
   - Step count and a breakdown by component type
   - Whether the consumer spec resolved (and from where) or graceful-degrade
     neutral defaults were used (state the WARNING prominently if so)
   - The output file path
3. **Suggest**: "Open in a browser to review; traverse the modules and complete
   a few checks. Answers reset on refresh (expected — persistence is deferred)."

## Phase 6 — Validate the generated file

Run the output validator on the file you just wrote:

```
python3 ${CLAUDE_PLUGIN_ROOT}/scripts/validate_workbook.py <output-path>
```

It checks the invariants the artifact must hold: **standalone** (no external
`<script src>` / CDN), **in-memory only** (no `localStorage` / `sessionStorage`
/ `indexedDB` / `postMessage`), **globally-unique element ids** (critical after
a fan-out assembly), and warns on missing a11y landmarks or a missing
`system-ui` font fallback. **Errors exit non-zero — fix them before reporting
the workbook as done.** (If `${CLAUDE_PLUGIN_ROOT}` is unavailable, run it by its
repo-relative path `scripts/validate_workbook.py`.)

## Overlay invocation (post-base-draft)

After producing the base draft for this command (the generated workbook HTML
plus its step/component manifest), follow
`${CLAUDE_PLUGIN_ROOT}/assets/runtime/overlay-protocol.md` to discover and apply
consumer overlays. The runtime walks `<cwd>/.claude-plugin/plugin.json`, finds
skills declaring `overlay_target: ["workbook-generate"]` in their frontmatter,
sorts them by `overlay_priority`, and applies them in order.

For this command, expect (when a consumer like `chimera-academy` is installed):
- Structural overlays (priority ~50) — enforce the consumer's workbook step
  patterns, component selection, and module-chapter conventions on top of the
  base draft.
- Voice / editorial overlays (priority ~100) — apply the consumer's brand
  palette/typography, voice transforms, and any momentum/recap copy on the
  hero/recap steps.

Layer 1 invariants (`au_id`, `activity_type`, and the stable cmi5/xAPI
identifiers — applied to the underlying text-class AUs, not the workbook
wrapper) remain immutable; overlay outputs that mutate them abort the run with a
clear error pointing at the offending `SKILL.md` path. Layer 2 contradictions
(e.g. decorative-only interactivity, missing accessibility roles) log a visible
warning but do not abort. Discovery returns zero overlays in a consumer without
`.claude-plugin/plugin.json` — the base workbook is generated directly with
neutral defaults, with no warning.

## `${CLAUDE_PLUGIN_ROOT}` defensive note

This command resolves sibling files via the plugin substitution token
`${CLAUDE_PLUGIN_ROOT}` (the skill, the base template, the overlay protocol).
In normal in-plugin execution the token expands to the IDT install path and the
reads succeed. If you are running from a direct checkout of this repo (or any
context where the plugin substitution layer is not active), the token will not
expand and the reads fail with "no such file or directory". When that happens:
detect the failed resolution, emit a **visible warning** naming the token and
the path it should have expanded to, fall back to reading the sibling files by
their repo-relative paths (`skills/workbook-generate/SKILL.md`,
`assets/templates/workbook/workbook-base.html`,
`assets/runtime/overlay-protocol.md`), and continue. Never crash; never silently
skip the design system.

## Migrated from SKILL.md (SSS remediation)

This skill encodes the design system for **interactive course workbooks** — a
single, standalone, self-contained HTML artifact that renders a whole course's
**text classes** (`text-*.md`) as an interactive explainer the learner scrolls
or steps through.

It is the student-facing sibling of `course-visualize` (which produces an
instructor-facing analytics view of the same course). Where `slides-generate`
turns a **video brief** into a deck for live teaching, `workbook-generate`
turns the **reading classes** into a self-study / screen-share artifact.

The philosophy is borrowed from interactive-HTML explainers: a concept should
recover its natural shape. A process becomes a navigable flow, a comparison
becomes a side-by-side, code becomes annotated-and-copyable, and "do you
follow?" becomes a reveal + a check question. Interaction is **felt**, not
described — but it is delivered through a **curated, tested component kit**, not
freeform per-concept JavaScript.

## What this skill is NOT

- It is **not** a slide system (`slides-generate` owns that).
- It is **not** a persistence layer. V1 holds all learner answers **in memory
  only** — refresh resets. No `localStorage`, no `postMessage`, no parent-frame
  communication, no backend. (Those are deliberately deferred.)
- It does **not** ship brand tokens. Palette / typography / voice come from the
  consumer's `instruction-bundle-spec.yaml`. This knowledge base is
  voice-neutral and must stay that way (the "would this help an instructor in
  Argentina shipping a Python course on Moodle?" test).

## The artifact (per-course by default)

One `workbook-{course-slug}.html` covering **all modules** of a course, with:

- a **module-chunked navigable flow** (default, `scroll_behavior: doc`): one
  module ("lesson") shows at a time — the Articulate-Rise model, not one endless
  scroll. A **stepped** flow (one screen at a time, for screen-recording) is the
  alternative. **No scroll-snap** — plain smooth scroll within a lesson.
- a **table of contents** that switches the active module — a **sticky sidebar
  on desktop**, a **collapsible "Contents" menu on mobile** (a slim sticky bar +
  toggle, never a wall of links pushing content down);
- a **progress indicator** (module-based) and, at each module's end, an **arc
  indicator** ("Module N of M") + a **forward-hook** Next control;
- **interactive blocks** chosen to match each piece of content's shape (see the
  mapping rules below).

### Light-touch storytelling (structure here, voice in the overlay)

The base ships the *slots* that give a course narrative momentum, voice-neutral:
the **arc indicator** (where you are), and a **forward-hook** on the Next control
— a primary action line (`Next: {title} →`) plus an **optional teaser line**
that is a **voice slot**. Leave the teaser empty in the base draft (it hides via
`:empty`, so a generic consumer just sees `Next: {title} →`); the consumer's
voice overlay fills it with momentum copy (the L3 "momentum endings" concern).
Richer beats (transition/closure cards, connective lesson intros) are a
deliberate future addition, not in the base today.

An optional `--scope module` narrows generation to a single module
(`workbook-{module-slug}.html` under that module).

## The curated component kit

Each component is a documented, theme-variable-driven, accessible-by-construction
block. **This catalog is owned by IDT base** — the canonical, voice-neutral
vocabulary of what an interactive workbook can contain. The base template ships
the HTML/CSS/JS for all of them; the command composes a workbook by selecting
and filling them. A consumer MAY narrow, extend, or set options on this catalog
via an **optional** `workbooks.components` override in their spec; absent that
override, the full catalog is available with sensible defaults. The library
itself never lives in the consumer spec — only brand theming and thin
preferences do.

> **What interactivity is FOR here.** The artifact's job is to **display rich
> information**. Per the source thesis, interactivity earns its place in exactly
> two ways: (a) **felt understanding** — drag/click and *see* the effect
> (knobs, diagrams, simulations); or (b) **closing the loop** — hand the learner
> something to take back to Claude or a mentor (**export / copy-as-prompt**).
> It does NOT capture answers. Because V1 persists nothing, a widget that
> records a learner's input and does nothing with it (an ungraded quiz to
> nowhere, a reflection box that evaporates on refresh) is an anti-pattern.
> Self-check belongs in **predict-and-reveal** (immediate, no capture); taking
> work forward belongs in **export**.

### Baseline (always available)

| Component | Purpose |
|---|---|
| **step / section** | A unit of the flow. Each `H2` of a reading is typically one step. |
| **lede** | A one-line lead paragraph (`.wb-lede`) that frames a step before the body. Bigger, muted; sets up what the step is about. |
| **statement / callout** | A bordered emphasis block for a load-bearing sentence; key words in `<strong>` render in the accent. |
| **quote** | A pull-quote (`.wb-quote` `<blockquote>` + optional `<cite>`) for a memorable/authoritative line. |
| **progress bar** | Course-level and per-module completion %. Updates as the learner advances. |
| **completion event** | Fired (not persisted) when the learner reaches the end. A hook point for V2. |

### Progressive disclosure

| Component | Purpose |
|---|---|
| **accordion** | Collapsible detail blocks. Scaffolds complexity — TL;DR open, depth on demand. |
| **tabs** | Parallel variants on one surface (e.g. "Python / JS / Go", "before / after"). |
| **reveal** | Hide content until the learner asks for it. |
| **predict-and-reveal** | A "think about this first" prompt + a hidden **model answer / expert take**. The self-check pattern — pedagogy via retrieval + immediate feedback, with **no capture and no grading**. Replaces ungraded quizzes/input boxes. |

### Loop-closer (the "stay in the loop" move)

| Component | Purpose |
|---|---|
| **export / copy-as-prompt** | A button that copies a ready-made prompt (or the learner's notes) to the clipboard so they can paste it into Claude or send it to a mentor. The only way interaction leaves a no-persistence artifact — turns passive display into two-way. Clipboard has a `file://` fallback. |

### Inline SVG (restores the spatial dimension)

| Component | Purpose |
|---|---|
| **flow diagram** | A process / pipeline as clickable, ordered steps. |
| **comparison diagram** | Two or more options laid out spatially for contrast. |
| **chart** | A small bar / line chart. Hand-rendered SVG with **precomputed coordinates** (no runtime scale fn) and the **single salient datum recolored** to the accent (`.is-peak`) while the rest stay neutral — the highlight is itself a teaching move. No library. |
| **annotated figure** | An SVG figure with callout labels. |

### Annotated code

| Component | Purpose |
|---|---|
| **code block** | Syntax-styled code with a copy button (with a `file://` clipboard fallback) and optional margin annotations / line callouts. High value for a coding curriculum. **Syntax highlighting** is dependency-free: wrap tokens by role in `<span>`s — `kw` (keyword), `str` (string), `num` (number), `fn` (function/type), `cmt` (comment). Fixed legible hues on the dark code surface (not brand tokens). |
| **code diff** | A before -> after variant of the code block: removed lines (`.diff-del`, struck through) and added lines (`.diff-add`) banded inline. Teaches *the change*, not just the result — the core move of teaching code. |

### Parametric knob (the reliable "felt" interaction)

| Component | Purpose |
|---|---|
| **knob** | A slider whose value writes a CSS custom property (`--knob`) that a preview element consumes and a readout mirrors. Lets a learner *drag and watch the effect* — the felt interactivity of the reference site's simulations, delivered through a fixed, tested component rather than bespoke per-concept JS. In-memory only. |
| **knob (split-bar)** | The `is-split` preview variant: a full-width **A-vs-B bar** where the value portion is the accent and the remainder is `--wb-accent-2`, with a 2-item legend. Use when the value is one side of a split (e.g. P(1) vs P(0)) so the bar matches a caption that names both outcomes. Same `--knob` wiring — no extra JS. |

### Course navigation

| Component | Purpose |
|---|---|
| **module chapter** | A titled chapter grouping a module's reading steps. |
| **table of contents** | Jump-to navigation across modules; reflects progress. |

### Stretch tier (only when a concept truly needs it — add deliberately, test it)

| Component | Purpose |
|---|---|
| **live simulation** | A measured simulation — state array -> recompute -> diff-vs-previous -> re-render, with a readout that prints the lesson's key metric live (e.g. "25% of keys moved"). The most powerful pattern in the reference, but the most expensive to generate/QA — reach for the **knob** first. |
| **state visualizer** | A small interactive state machine / structure (e.g. add/remove nodes) for a concept best understood by manipulation. |

These are the most fragile to generate and the most expensive to QA. Prefer a
baseline or disclosure component unless manipulation is the point of the lesson.

## Semantic color language

Color carries consistent meaning across every component (and is always paired
with text or an icon — never color alone, per the accessibility contract):

- **accent** (`--wb-accent`) = the *current / focal / interactive* thing — the
  active step, a selected tab, the salient datum on a chart, an interactive
  control, a key term.
- **good** (`--wb-good`) = *success / done / favourable* — a completed step, the
  favourable side of a comparison, added lines in a diff.
- **bad** (`--wb-bad`) = *removed / unfavourable* — the weak side of a
  comparison, removed lines in a diff.

This mirrors the reference site's clay / olive / rust roles. Consumers retheme
the hexes via the spec's `design.palette`; the *roles* stay fixed so the visual
grammar is stable across a course (stable grammar = lower cognitive load).

## Content-shape -> component mapping (the pedagogical core)

Read the reading's prose and promote it into the component whose shape fits.
**These are heuristics — starting points, not a lookup table.** Don't map
mechanically (every table → the same chart). Pick the representation that best
illuminates *this* concept, and **deliberately vary across a course**: if three
sections each hold a comparison, they should not become three identical
diagrams — find the angle each one needs. Monotony (every workbook the same
shell with swapped text) is a failure mode, not a success criterion. With that
framing, the heuristics:

- **Course** -> module **chapters** (ordered by module directory), with a
  **table of contents** and course-level **progress**.
- **Each `text-*.md`** -> a run of steps inside its module chapter.
- **Each `H2`** -> a **step / section**.
- **A table** -> a **comparison diagram**, **tabs**, or a **chart** (pick by
  whether the table contrasts options, shows variants, or holds numbers).
- **An ordered "step 1 / 2 / 3" list or a described process** -> a **flow
  diagram** or a stepper.
- **A fenced code block** -> an **annotated code block**; if it shows an edit
  (old vs new), use the **code diff** variant.
- **A small dataset with a standout value** -> a **chart**, recoloring the peak.
- **A tunable relationship** ("as X grows, Y...") -> a **knob** so the learner
  drags X and watches Y; reach for a **live simulation** only if measuring the
  outcome is the lesson.
- **A quotable / load-bearing sentence** -> a **statement / callout**.
- **A digression or optional depth** -> an **accordion**.
- **Parallel alternatives** (languages, approaches) -> **tabs**.
- **End of each major section** -> an optional **predict-and-reveal** self-check
  (a "think about it first" question + a revealed model answer) — not a graded
  quiz. Sibling `quiz-*.md` files become predict-and-reveal checks.
- **Something the learner would want to take further** (a parameter they tuned,
  a reflection, a topic to go deeper on) -> an **export / copy-as-prompt** so it
  leaves the page as a prompt for Claude or a mentor.
- **Course intro** -> a **hero** step; **course end** -> a **recap** + the
  **completion event**.

Density guidance: not every paragraph needs a widget. Interactivity should
earn its place — one well-chosen interactive block per concept beats five
decorative ones. Long readings get chaptered and made collapsible so the
single-file artifact stays navigable.

## Invariant frame vs. creative payload (where the latitude is)

The base constrains the **frame**, not the **ideas**. Keep one set of things
identical across every workbook; let the other set differ freely per concept and
course:

- **Invariant (always the same):** brand tokens (palette/typography), the
  accessibility contract, the navigation/flow shell (TOC, progress, module
  chunking), and the standalone / no-CDN technical rules. Consistency here is the
  point — don't reinvent it.
- **Creative (should differ — make it differ):** the prose and explanations, the
  analogies and examples, **what each diagram actually depicts**, *which*
  components appear and how they're composed, chart data, comparison axes, knob
  parameters, simulation design. Two different courses should produce visibly
  different workbooks — not the same skeleton with the text swapped.

### The kit is a floor, not a ceiling

The component kit is the reliable, tested baseline — **not the limit of what you
may build.** The biggest creative surface is **inline SVG**: the kit gives you
the styling shell (`.wb-figure`, brand colors, arrow markers), but *what the
figure depicts* — a hashing ring, a token-bucket, a state machine, a spatial
layout unique to the concept — is yours to author. When a concept needs a
visualization the kit doesn't have, **author it directly** with inline SVG/CSS,
honoring the design tokens + accessibility contract. Bespoke **static / SVG / CSS**
visualization is encouraged. The only thing to avoid is fragile, untested
**stateful JS** widgets — those should be added to the kit deliberately (and
tested), not improvised per page.

## Generation at scale: per-module fan-out (orchestration)

A per-course workbook can span many modules × text classes — more than one
context window composes well in a single pass. So generation is **size-gated**:

- **Small course** (≈ 2 modules or fewer) → compose **linearly** in one pass.
- **Larger course** → **map → reduce**: dispatch one `workbook-module-composer`
  subagent **per module** (in parallel, via the standard Task/Agent tool — never
  a session-specific orchestration tool; the command must stay portable), then
  the orchestrator **assembles** the returned fragments into the single
  self-contained workbook.

This is also a quiet win for variety: independent per-module composition resists
the "I already used a chart, reuse it" monotony a single pass can fall into.

### The fragment contract (what binds it together)

Each composer returns a **MANIFEST** (`{ moduleId, title, steps[], components_used }`)
plus a **FRAGMENT**: one `<div class="wb-module" id="mod-{N}">` of namespaced
`.wb-step`s and kit components — **not** a full document. Rules:

- **ID & attribute namespacing:** every `id` / `aria-controls` /
  `aria-labelledby` / label `for` / form-control `name` is prefixed `m{N}-`
  (module index) so fragments concatenate without id collisions, broken label
  associations, or cross-module radio-group bleed.
- **Fragment only:** no `<html>/<head>/<style>/<script>`, no `.wb-progress`, no
  `.wb-nav`, **no `.wb-module__nav` footer**. Those are global and the
  orchestrator owns them — the footer is added at assembly so the "Module N of M"
  arc is correct.
- **No hardcoded brand:** consume design tokens (`var(--wb-accent)`, …), never
  literal hex/fonts. Voice-neutral; the forward-hook teaser stays an overlay
  slot.

### Why it stays consistent (no stitched-together feel)

The shared `instruction-bundle-spec.yaml` (brand / a11y / kit) is the binding
contract handed to every composer, so fragments are visually uniform by
construction. The **assembler** then runs a normalization pass — verify each
fragment uses only allowed components, IDs are namespaced + globally unique,
a11y roles are present — and runs the variety/fit self-check on the assembled
whole. Drift is bounded by the frame, not left to chance.

## Consuming the consumer spec (`instruction-bundle-spec.yaml`)

The workbook's brand + structural vocabulary comes from the consumer's
`instruction-bundle-spec.yaml` (see the command for resolution order). This
skill reads:

- **`design`** (top level) -> `palette`, `typography`, `voice`, `spacing`,
  `components`. Inlined into the generated HTML as CSS custom properties.
- **`workbooks.scroll_behavior`** -> `doc` (navigable, module-chunked; **default**)
  or `stepped` (one screen at a time, for recording). No scroll-snap.
- **`workbooks.navigation`** -> TOC layout (sidebar desktop / collapsible mobile),
  arc indicator, and the forward-hook on the Next control (teaser = voice slot).
- **`workbooks.animation`** -> `on_enter` transition + `reduced_motion` policy.
- **`workbooks.step_patterns`** -> the available step layouts (hero, content,
  quiz, branch, progress, ...).
- **`workbooks.components`** (OPTIONAL) -> a consumer **override layer** on top
  of IDT's built-in catalog (the vocabulary above, owned by IDT base). When
  present, it may enable/disable components, set options, or opt into the
  stretch tier. **When absent, the full IDT catalog is available with sensible
  defaults** — the workbook is fully rich, not plainer. The consumer spec never
  *defines* the library; it only themes and tunes it.

### Validate before generating

Fail fast (with a clear, path-pointing error) when required keys are missing:
`design.palette.accent`, `design.typography.family.body`,
`workbooks.step_patterns`. Do not emit a half-themed artifact.

### Graceful degrade (never crash)

If `instruction-bundle-spec.yaml` cannot be resolved from any source, emit the
workbook anyway with **neutral defaults** (system-ui typography, a single
monochrome accent, a generic stepped layout) and a **visible WARNING** — both
to the user (stderr / chat) and as an HTML comment at the top of the generated
file. Never silently produce a neutral artifact as if the spec said so, and
never crash.

## Standalone HTML contract

- **No CDN runtime dependencies.** Corporate / school networks block them.
  Fonts are the one allowed exception — a Google Fonts `<link>` with a
  `system-ui` fallback in the font stack.
- **No build step, no framework.** Inline `<style>` and inline vanilla
  `<script>`. The file opens in any browser by double-clicking it.
- **Design CSS inlined at generation time** from the `design` palette/type.
- **Self-contained assets.** Any image is inlined (e.g. base64) or referenced
  relative to the file; nothing fetched at runtime.

## Accessibility contract (not optional)

- Full keyboard operation: Tab order follows reading order; **Enter / arrow
  keys advance** steps; all interactive controls are focusable.
- Landmark roles: each step is a `role="region"` with an `aria-label`; the
  nav layer is a `<nav>`; progress uses `role="progressbar"` with
  `aria-valuenow`.
- `prefers-reduced-motion: reduce` disables enter animations and smooth-scroll.
- Color contrast meets WCAG AA for text on the chosen background (verify the
  consumer's palette; the neutral defaults already pass).
- State conveyed by text + icon, not color alone (e.g. diff add/del, comparison).

## Anti-patterns

- Hardcoding any brand token, copy, or "Chimera"-ism in this skill or the base
  template. Brand lives in the consumer spec.
- Hardcoding the component catalog or step patterns here instead of reading
  them from the spec.
- Fragile, untested **stateful JS** widgets improvised per page. Compose
  stateful interactivity from the tested kit, and extend the kit deliberately
  (with tests) when a concept truly needs a new interaction. (This is *not* a
  ban on creative static / SVG / CSS visualization — author those freely; see
  "The kit is a floor, not a ceiling.")
- **Monotony.** Mapping every content type to the same component so every
  workbook is one shell with swapped text. Vary the representation to fit each
  concept; two different courses should look visibly different.
- Decorative interactivity. Every widget must teach something the prose alone
  could not convey as well.
- **Capture-to-nowhere widgets.** Do not add inputs that record a learner's
  answer and do nothing with it (ungraded quiz, reflection box). With no
  persistence they are dead ends. Use **predict-and-reveal** for self-check and
  **export** to take work forward.
- Persisting state in V1. The completion event is a fire-only hook; nothing
  else is stored.
