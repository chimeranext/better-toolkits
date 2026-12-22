# clipmint-generate-shorts — protocol

## Purpose and when to use

Turn one long recording (podcast, interview, vlog, tutorial, stream
VOD, or a recorded ISO file handed off from live production) into
ranked, captioned vertical clips for YouTube Shorts, Instagram
Reels, and TikTok. Use when the user asks to clip a long video,
make Shorts/Reels/TikToks from a recording, or extract the best
moments of a VOD. This is the `[CON·CLP]` clipping step: live
capture lives in `streamer-vtuber-toolkit`; the recorded file and
its transcript are the inputs here.

## Inputs

- Source video: a local file, or a URL the app can fetch. A local
  ISO recording plus its transcript is a valid source file.
- Clip prompt in plain words, for example: count ("5 clips"), kind
  of video, approximate length per clip, or an exact span
  ("cut 14:45 to 15:30", which skips ranking).
- Layout and caption choices: framing (webcam over gameplay,
  face-follow crop, or centre crop), caption style and placement.
- Ranking model provider and the user's own API key, if a cloud
  provider is chosen. Keys stay in the app settings on the user's
  machine; never put a key in this repo, in chat, or in a log.
- Publish intent, confirmed by the user before anything is uploaded.

## Tool surface (documented upstream only)

ClipMint (kleZ799/clipmint) ships desktop builds, not a documented
headless CLI. Operate the app; do not invent CLI flags.

- Download the build for the host OS from the upstream releases
  (clipmint.dev / GitHub releases). Upstream states Windows is its
  tested build, the macOS build is a beta, and the Linux build has
  not been tested on a real Linux desktop. Treat non-Windows use as
  pending smoke until a run completes on that host.
- The app transcribes locally (faster-whisper), detects the kind of
  video, ranks moments, renders 9:16 clips with burned-in
  word-by-word captions, jump cuts and punch-ins, and writes
  per-platform packaging (titles/descriptions/tags for Shorts,
  captions/hashtags for Reels and TikTok). Each clip card shows a
  score split (Hook, Moment, Look, Energy, Pace) and the reason it
  ranked where it did.
- Ranking calls the chosen AI provider with transcript text. The
  upstream fallback order is Gemini, Groq, OpenRouter, Ollama,
  Custom, OpenAI, Claude. An Ollama-only run keeps transcript and
  frames on the machine. State which provider the run uses before
  starting a long run.
- Upload is user-initiated in the app (YouTube via its official API;
  TikTok and Instagram require the manual last step upstream).
  This skill never uploads, schedules, or deletes without explicit
  user confirmation of the exact clips and times.

## Steps

1. Verify the source file exists and note its duration and kind of
   video. Prefer the local file over a re-download when the user
   already has the recording.
2. Open the source in ClipMint and write the prompt: how many
   clips, rough length, flavour ("2 funny ones"), or an exact span.
3. Pick framing and captions (style, size, placement), and the
   processor/model settings. Confirm the provider and any key are
   the user's own choice for this run.
4. Run the job. Stages are Fetching, Transcribing, Ranking,
   Rendering, Captions. A long VOD takes minutes to tens of
   minutes; do not report progress you did not observe in the app.
5. Inspect the ranked cards. Read the per-clip reason and score
   bars. Discard or fix weak hooks, black/dark openings, menus, or
   near-duplicate spans before packaging.
6. Fix per clip when needed: drag the frame, correct caption words
   (the app re-burns captions from the corrected text), or adjust
   in/out points. Only the affected clip re-renders.
7. Review the packaging tab for each platform. Rewrite any title
   that fell back to the first spoken line; the app itself refuses
   to upload such clips, and the user must approve final text.
8. Deliver the clip files and packaging text. Upload or scheduling
   happens only after the user confirms the exact files, titles,
   and times in the app.

## Output verification

- Each delivered clip is a readable video file in the run's clips
  folder, vertical 9:16. Check duration, resolution, and codec
  with `ffprobe` on at least the first delivered clip.
- Spot-check one clip against the source span: the spoken words,
  captions on screen, and the payoff moment must match the ranked
  reason. Extract a mid-clip frame with `ffmpeg` and view it when
  framing is in doubt.
- Confirm no delivered title is an unedited first-spoken-line
  fallback, and that no clip was uploaded without confirmation.

## Honest limits and verification status

- Verified in this scaffold (2026-12-15): upstream features,
  stages, score split, provider ladder, and build status above are
  from the kleZ799/clipmint README and macro-plan §12.4. No binary
  was run here: `clipmint` is not on PATH in the scaffold
  environment, so no clip was generated for this change.
- Pending smoke: install the app on the target host, clip a short
  known recording (exact-span mode first, then prompt mode),
  verify files with `ffprobe`, and record host OS, app version,
  provider, and run time in the change evidence before calling
  this skill covered on that OS. Linux and macOS stay pending
  until that run exists.

## License and attribution

Upstream: kleZ799/clipmint, MIT license. This protocol operates
the upstream app as an external tool; no upstream code is vendored
in this repo. Keep the MIT notice with any material adapted from
upstream.
