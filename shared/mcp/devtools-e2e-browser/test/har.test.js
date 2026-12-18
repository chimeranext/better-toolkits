import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { buildHar, defaultHarPath, recordNetwork, writeHar } from "../har.js";

function fakeCdp() {
  const handlers = new Map();
  return {
    sent: [],
    async send(method) {
      this.sent.push(method);
    },
    on(event, fn) {
      handlers.set(event, fn);
    },
    emit(event, payload) {
      const fn = handlers.get(event);
      if (fn) fn(payload);
    },
  };
}

describe("HAR recorder", () => {
  it("defaults to the XDG state dir and honors the override", () => {
    const now = new Date("2026-12-17T12:00:00.000Z");
    assert.equal(
      defaultHarPath({ XDG_STATE_HOME: "/state" }, now),
      "/state/devtools-e2e/har/devtools-e2e-2026-12-17T12-00-00-000Z.har",
    );
    assert.equal(
      defaultHarPath({ XDG_STATE_HOME: "/state", DEVTOOLS_E2E_HAR_DIR: "/x" }, now),
      "/x/devtools-e2e-2026-12-17T12-00-00-000Z.har",
    );
  });

  it("enables Network and records a request/response pair", async () => {
    const cdp = fakeCdp();
    const recorder = await recordNetwork(cdp);
    assert.deepEqual(cdp.sent, ["Network.enable"]);
    cdp.emit("Network.requestWillBeSent", {
      requestId: "1",
      timestamp: 1000,
      request: {
        method: "GET",
        url: "http://127.0.0.1:9222/json",
        headers: { Accept: "x" },
      },
    });
    cdp.emit("Network.responseReceived", {
      requestId: "1",
      timestamp: 1000.1,
      response: {
        status: 200,
        statusText: "OK",
        mimeType: "application/json",
        headers: { "content-type": "application/json" },
        protocol: "http/1.1",
      },
    });
    cdp.emit("Network.loadingFinished", {
      requestId: "1",
      timestamp: 1000.2,
      encodedDataLength: 42,
    });
    const entries = await recorder.stop();
    assert.equal(entries.length, 1);
    assert.equal(entries[0].request.url, "http://127.0.0.1:9222/json");
    assert.equal(entries[0].response.status, 200);
    assert.equal(entries[0].response.content.size, 42);
    assert.ok(entries[0].time > 0);
  });

  it("writes a HAR 1.2 document", () => {
    const dir = mkdtempSync(join(tmpdir(), "har-"));
    const path = join(dir, "x.har");
    writeHar(buildHar([]), path);
    const doc = JSON.parse(readFileSync(path, "utf8"));
    assert.equal(doc.log.version, "1.2");
    assert.deepEqual(doc.log.entries, []);
  });
});
