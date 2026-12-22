import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assertHeadedArgs,
  assertHeadedEnv,
  assertHeadedUserAgent,
  mentionsHeadlessFlag,
} from "../headed.js";

describe("headed-only gate", () => {
  it("detects headless flags", () => {
    assert.equal(mentionsHeadlessFlag("--headless"), true);
    assert.equal(mentionsHeadlessFlag("--headless=new"), true);
    assert.equal(mentionsHeadlessFlag("--headless=1"), true);
    assert.equal(mentionsHeadlessFlag("--headless=0"), true);
    assert.equal(mentionsHeadlessFlag("--remote-debugging-port=9222"), false);
  });

  it("rejects HEADLESS env", () => {
    assert.throws(() => assertHeadedEnv({ HEADLESS: "1" }), /HEADLESS/);
    assert.throws(() => assertHeadedEnv({ HEADLESS_CHROME: "true" }), /HEADLESS_CHROME/);
    assert.throws(() => assertHeadedEnv({ BROWSER_HEADLESS: "yes" }), /BROWSER_HEADLESS/);
    assert.doesNotThrow(() => assertHeadedEnv({ HEADLESS: "0" }));
    assert.doesNotThrow(() => assertHeadedEnv({}));
  });

  it("rejects headless argv", () => {
    assert.throws(() => assertHeadedArgs(["--headless=new"]), /Headless/);
    assert.doesNotThrow(() =>
      assertHeadedArgs(["--remote-debugging-port=9222"]),
    );
  });

  it("rejects HeadlessChrome user agent", () => {
    assert.throws(
      () =>
        assertHeadedUserAgent(
          "Mozilla/5.0 HeadlessChrome/120.0.0.0 Safari/537.36",
        ),
      /HeadlessChrome/,
    );
    assert.doesNotThrow(() =>
      assertHeadedUserAgent("Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36"),
    );
  });
});
