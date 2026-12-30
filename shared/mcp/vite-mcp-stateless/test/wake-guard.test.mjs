import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { spawnDecision, tokenMatches } from "../wake-guard.mjs";

const base = {
  mode: "spawn",
  wakeToken: "s3cr3t-token",
  presentedToken: "s3cr3t-token",
  originHostname: "peer-box",
  ownHostname: "this-box",
  spawnInFlight: false,
  lastSpawnAtMs: 0,
  nowMs: 1_000_000,
  cooldownMs: 60_000,
};

describe("tokenMatches", () => {
  test("accepts only exact non-empty string matches", () => {
    assert.equal(tokenMatches("abc", "abc"), true);
    assert.equal(tokenMatches("abc", "abd"), false);
    assert.equal(tokenMatches("abc", "abcd"), false);
    assert.equal(tokenMatches("", "abc"), false);
    assert.equal(tokenMatches(undefined, "abc"), false);
    assert.equal(tokenMatches("abc", ""), false);
  });
});

describe("spawnDecision", () => {
  test("authorizes a well-formed wake request", () => {
    assert.deepEqual(spawnDecision(base), { spawn: true, reason: "authorized" });
  });

  test("mode off never spawns, even with a valid token", () => {
    assert.equal(spawnDecision({ ...base, mode: "off" }).reason, "mode-off");
    assert.equal(spawnDecision({ ...base, mode: undefined }).reason, "mode-off");
  });

  test("missing server token or presented token never spawns", () => {
    assert.equal(spawnDecision({ ...base, wakeToken: "" }).reason, "no-wake-token-configured");
    assert.equal(spawnDecision({ ...base, presentedToken: "wrong" }).reason, "invalid-or-missing-token");
    assert.equal(spawnDecision({ ...base, presentedToken: undefined }).reason, "invalid-or-missing-token");
  });

  test("self-origin messages never spawn (anti ping-pong)", () => {
    const decision = spawnDecision({ ...base, originHostname: base.ownHostname });
    assert.deepEqual(decision, { spawn: false, reason: "self-origin" });
  });

  test("busy and cooldown guards refuse without spawning", () => {
    assert.equal(spawnDecision({ ...base, spawnInFlight: true }).reason, "busy");
    assert.equal(
      spawnDecision({ ...base, lastSpawnAtMs: base.nowMs - 59_999 }).reason,
      "cooldown",
    );
    assert.equal(
      spawnDecision({ ...base, lastSpawnAtMs: base.nowMs - 60_000 }).spawn,
      true,
    );
  });
});
