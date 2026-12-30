// Pure wake-spawn decision logic for the A2A executor.
//
// The executor normally answers deterministically (ping / host_info /
// echo). Wake mode lets an authorized peer message spawn a real headless
// agent run whose output becomes the task artifact. Spawning an LLM run
// is expensive and abusable, so the decision is deliberately boring:
//
//   1. mode must be explicitly "spawn" (opt-in env, off by default);
//   2. a wake token must be configured on this server;
//   3. messages originating from this same hostname never spawn
//      (anti ping-pong between the two machines);
//   4. the presented token must match (constant-time compare);
//   5. at most one spawn in flight, plus a cooldown after each spawn.
//
// The token travels in an HTTP header, never in the message payload:
// payloads are stored in task history and would leak it to any reader.

import { timingSafeEqual } from "node:crypto";

export function tokenMatches(provided, expected) {
  if (typeof provided !== "string" || typeof expected !== "string") return false;
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function spawnDecision({
  mode,
  wakeToken,
  presentedToken,
  originHostname,
  ownHostname,
  spawnInFlight,
  lastSpawnAtMs,
  nowMs,
  cooldownMs,
}) {
  if (mode !== "spawn") return { spawn: false, reason: "mode-off" };
  if (!wakeToken) return { spawn: false, reason: "no-wake-token-configured" };
  if (originHostname && ownHostname && originHostname === ownHostname) {
    return { spawn: false, reason: "self-origin" };
  }
  if (!tokenMatches(presentedToken, wakeToken)) {
    return { spawn: false, reason: "invalid-or-missing-token" };
  }
  if (spawnInFlight) return { spawn: false, reason: "busy" };
  if (lastSpawnAtMs && nowMs - lastSpawnAtMs < cooldownMs) {
    return { spawn: false, reason: "cooldown" };
  }
  return { spawn: true, reason: "authorized" };
}
