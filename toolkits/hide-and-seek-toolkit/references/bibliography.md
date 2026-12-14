# Bibliography — personal sources (10)

Preserved faithfully from the monolith protocol §6 (fetched 2026-12-13) when the monolithic `hide-and-seek` skill was restructured into the v4 flat taxonomy. [S1] is the morluto/awesome-reverse-engineering index; the remaining sources are the personally-read sources behind `protect-design-obfuscation-and-verify-builds`, `static-recover-control-flow`, and `platform-recover-dart-flutter-snapshots`. The SentinelOne source [S3] was NOT REACHED (HTTP 429) and no claim rests on it — recorded here exactly as in the monolith.

- **[S1] morluto/awesome-reverse-engineering — README (GitHub index).**
  Master index used for §2 tool routing: triage (Detect It Easy, capa,
  FLOSS, LIEF), Android/managed (Apktool, JADX, CFR, Vineflower, dnSpyEx,
  ILSpy, Androguard, MobSF, MASTG), JS (webcrack, DevTools), Dart (Blutter,
  r2flutter, reFlutter), native/deobfuscation (Ghidra, Radare2, PE-sieve,
  Scylla), dynamic (Frida, objection, Medusa), and the sandbox rule.
  https://github.com/morluto/awesome-reverse-engineering/blob/main/README.md
- **[S2] Ferib — "Reversing Common Obfuscation Techniques" (hktalent/MyDocs
  mirror; original ferib.dev).** Worked native patterns: H4 import
  trampolines resolved by folding register arithmetic, and H3 opaque-branch /
  overlapping-instruction junk with the Deflow deobfuscation algorithm;
  honest cost accounting (one function ≈ 40 min by hand). Used in §1 H3/H4
  and §3 step 6.
  https://github.com/hktalent/MyDocs/blob/main/Ferib%3A%20Reversing%20Common%20Obfuscation%20Techniques.md
- **[S3] SentinelOne — "Obfuscation" (Cybersecurity 101). NOT REACHED.**
  Both the requested URL
  (https://www.sentinelone.com/cybersecurity-101/cybersecurity/Obfuscation-Cyber-Security/)
  and the alternate `/Obfuscation-Cybersecurity/` path returned HTTP 429
  (Vercel Security Checkpoint) via webfetch and via curl with a browser
  user-agent on 2026-12-13. No claim in this protocol rests on [S3];
  re-fetch when the checkpoint clears or drop the source by controller
  ruling.
- **[S4] PreEmptive — "11 code obfuscation and protection techniques"
  (2026-12-10).** Vendor-neutral taxonomy: 8 transforms (renaming, string
  protection, control-flow, opaque predicates, dead code, metadata
  reduction, instruction transformation, reflection-aware renaming) vs 3
  runtime defenses (tamper detection, anti-debugging, root/emulator/hook
  detection); states obfuscation ≠ encryption ≠ minification, and the
  mapping-file/secrets mistakes. Used in §1 and §5.
  https://www.preemptive.com/blog/code-obfuscation-techniques/
- **[S5] Guardsquare — "What Happens When You Decompile an Obfuscated APK"
  (2018-03-24, still canonical).** Empirical decompiler behavior under H1/H2/
  H3 on Android: names unrecoverable (only guessable), encrypted strings
  invisible to static tools, scrambled CFGs; multi-layer hardening of code,
  resources, assets, and manifest. Used in §1–§3.
  https://www.guardsquare.com/blog/decompiling-obfuscated-android-applications
- **[S6] Elastic Security Labs — "LLM-Driven Reverse Engineering vs
  Iterative LLM Obfuscation" (2026-04-21).** Tigress benchmark (Claude Opus
  4.6 + IDA MCP): transforms ranked by cost/time damage; JIT and layered
  combos defeat autonomous agents; three vibecoded anti-LLM variants
  (chained-encryption "Matryoshka", decoy-solution "Double Fond", dispatch
  maze) exploiting context windows, budget caps, and shortcut bias. Basis
  for H8–H10 and the budgeting rule in §3 step 7.
  https://www.elastic.co/security-labs/threat-command/llm-reversing-vs-llm-obfuscation
- **[S7] Neil Fox (0xf0x) — "Reverse engineering obfuscated code"
  (2019-04-29).** Script-level seek walkthrough: follow first calls, strip
  noise functions, fold constant arithmetic, decode char-code tables and
  layered base64, recognize hand-rolled XOR. Reference pattern for source-
  level H2/H3 in §3 steps 6–8.
  https://neil-fox.github.io/Reverse-Engineering-Obfuscated-Code/
- **[S8] Schrittwieser & Katzenbeisser — "Code Obfuscation against Static
  and Dynamic Reverse Engineering" (SBA Research, PDF).** Formal frame:
  Collberg potency/resilience/cost metrics, impossibility of perfect
  obfuscation (Barak et al.), branching-function/gadget diversification
  against dynamic analysis (H8), and why one traced run must not generalize.
  Read via `pdftotext` on 2026-12-13. Used in §1, §3 step 5, §5.
  https://publications.sba-research.org/publications/Code_Obfuscation_CameraReady.pdf
- **[S9] pub.dev — `stealth_enum` 3.0.3 (published 2026-12-02).** Dart hide
  case: stock enums leak names into the AOT object pool; extension-type
  replacement with HMAC-derived 32-bit values and optional XOR names;
  explicit threat model (does/does-not protect) and AOT verification
  benchmark. Basis for §4.
  https://pub.dev/packages/stealth_enum
- **[S10] aslamambiloly/stealth_enum_workspace (GitHub).** Source workspace
  for [S9]: packages, example app, `llms.txt`, and
  `scripts/verify_aot_strings.sh` empirical check. Confirms [S9] is backed
  by runnable verification, not only documentation.
  https://github.com/aslamambiloly/stealth_enum_workspace
