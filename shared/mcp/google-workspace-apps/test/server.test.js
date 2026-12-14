/** google-apps-multi-workspace tests — run with: node --test test/ (no network, no real token) */
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  loadRemotes,
  resolveRemote,
  buildRemoteTarget,
  buildRcloneArgs,
  runRclone,
  loadWorkspaceRemotes,
} from "../server.js";

const CONF = join(tmpdir(), "google-apps-test-rclone.conf");
const CONF_SINGLE = join(tmpdir(), "google-apps-test-rclone-single.conf");
const CFG_JSON = join(tmpdir(), "google-apps-test-default.json");
const OAUTH_JSON = join(tmpdir(), "google-apps-test-oauth.json");
const NOPE = join(tmpdir(), "google-apps-test-nonexistent.conf");
const WS_TOML = join(tmpdir(), "google-apps-test-remotes.toml");
const DUMMY_TOKEN_VALUE = "token-value-should-not-leak";
const DUMMY_SECRET = "dummy-secret";

function writeConf(path = CONF) {
  writeFileSync(
    path,
    [
      "[gdrive]",
      "type = drive",
      `token = {"dummy":"${DUMMY_TOKEN_VALUE}"}`,
      "",
      "[gdrive-team]",
      "type = drive",
      "client_id = dummy-client-id",
      "client_secret = dummy-client-secret",
      `token = {"dummy":"${DUMMY_TOKEN_VALUE}"}`,
      "",
    ].join("\n"),
  );
}

beforeEach(() => {
  writeConf();
  writeFileSync(CONF_SINGLE, "[only]\ntype = drive\n");
  writeFileSync(CFG_JSON, JSON.stringify({ remote: "gdrive" }));
});

afterEach(() => {
  for (const p of [CONF, CONF_SINGLE, CFG_JSON, WS_TOML]) rmSync(p, { force: true });
});

describe("loadRemotes", () => {
  it("lists section names only", () => {
    assert.deepEqual(loadRemotes(CONF), ["gdrive", "gdrive-team"]);
  });
  it("returns [] for a missing config", () => {
    assert.deepEqual(loadRemotes(NOPE), []);
  });
});

describe("resolveRemote — precedence", () => {
  const opts = (env = {}) => ({ confPath: CONF, env, configJsonPath: CFG_JSON });
  it("explicit param wins over env and config json", () => {
    assert.equal(resolveRemote("gdrive-team", opts({ RCLONE_REMOTE: "gdrive" })), "gdrive-team");
  });
  it("env wins over config json", () => {
    assert.equal(resolveRemote(undefined, opts({ RCLONE_REMOTE: "gdrive-team" })), "gdrive-team");
  });
  it("config json remote is the fallback selector", () => {
    assert.equal(resolveRemote(undefined, opts()), "gdrive");
  });
  it("single configured remote is used when nothing selects one", () => {
    assert.equal(
      resolveRemote(undefined, { confPath: CONF_SINGLE, env: {}, configJsonPath: NOPE }),
      "only",
    );
  });
  it("ambiguous config fails listing names without leaking values", () => {
    assert.throws(
      () => resolveRemote(undefined, { confPath: CONF, env: {}, configJsonPath: NOPE }),
      (e) => {
        assert.match(e.message, /Multiple rclone remotes available \(gdrive, gdrive-team\)/);
        assert.ok(!e.message.includes(DUMMY_TOKEN_VALUE));
        return true;
      },
    );
  });
  it("unknown remote fails naming the available ones", () => {
    assert.throws(() => resolveRemote("nope", opts()), /Unknown rclone remote "nope" \(available: gdrive, gdrive-team\)/);
  });
  it("invalid remote names are rejected", () => {
    assert.throws(() => resolveRemote("bad:name", opts()), /Invalid rclone remote "bad:name"/);
  });
  it("missing config fails naming the expected path", () => {
    assert.throws(
      () => resolveRemote("gdrive", { confPath: NOPE, env: {}, configJsonPath: NOPE }),
      new RegExp(`No rclone remotes found in ${NOPE.replace(/\//g, "\\/")}`),
    );
  });
});

describe("workspace aliases (remotes.toml)", () => {
  it("maps workspace alias to rclone remote and defaults to personal", () => {
    writeFileSync(WS_TOML, 'default = "personal"\npersonal = "gdrive"\nwork = "gdrive-team"\n');
    const opts = { confPath: CONF, env: {}, configJsonPath: NOPE, remotesTomlPath: WS_TOML };
    assert.deepEqual(loadWorkspaceRemotes(WS_TOML), { default: "personal", personal: "gdrive", work: "gdrive-team" });
    assert.equal(resolveRemote(undefined, { ...opts, workspace: "work" }), "gdrive-team");
    assert.equal(resolveRemote(undefined, opts), "gdrive"); // default=personal
  });
  it("explicit remote still wins over workspace/default", () => {
    writeFileSync(WS_TOML, 'default = "personal"\npersonal = "gdrive"\nwork = "gdrive-team"\n');
    const opts = { confPath: CONF, env: {}, configJsonPath: NOPE, remotesTomlPath: WS_TOML };
    assert.equal(resolveRemote("gdrive-team", { ...opts, workspace: "personal" }), "gdrive-team");
  });
  it("unknown workspace fails listing workspaces and remotes", () => {
    writeFileSync(WS_TOML, 'default = "personal"\npersonal = "gdrive"\n');
    assert.throws(
      () => resolveRemote(undefined, { confPath: CONF, env: {}, configJsonPath: NOPE, remotesTomlPath: WS_TOML, workspace: "nope" }),
      /Unknown workspace "nope".*workspaces: personal/,
    );
  });
});

describe("buildRemoteTarget / buildRcloneArgs — argv safety", () => {
  it("builds root and nested targets, normalizing leading slashes", () => {
    assert.equal(buildRemoteTarget("gdrive", ""), "gdrive:");
    assert.equal(buildRemoteTarget("gdrive", "/a b/c.txt"), "gdrive:a b/c.txt");
  });
  it("keeps metacharacter paths as single argv elements (copyto semantics)", () => {
    const src = "/tmp/in $(touch /tmp/pwned) file.txt";
    const args = buildRcloneArgs({
      confPath: CONF,
      operation: "copyto",
      operands: [src, buildRemoteTarget("gdrive", "docs/a.txt")],
    });
    assert.deepEqual(args, ["--config", CONF, "copyto", src, "gdrive:docs/a.txt"]);
    assert.equal(args[3], src);
  });
});

describe("runRclone — injected runner", () => {
  it("passes the process env through untouched and adds no credentials", async () => {
    let captured;
    const runner = async (file, args, opts) => {
      captured = { file, args, opts };
      return { stdout: "ok-out", stderr: "" };
    };
    const args = buildRcloneArgs({ confPath: CONF, operation: "ls", operands: ["gdrive:"] });
    const out = await runRclone(args, {
      confPath: CONF,
      remote: "gdrive",
      runner,
      env: { RCLONE_BIN: "rclone-fake" },
      oauthClientPath: OAUTH_JSON,
    });
    assert.equal(out, "ok-out");
    assert.equal(captured.file, "rclone-fake");
    assert.equal(captured.opts.env.RCLONE_DRIVE_CLIENT_SECRET, undefined);
    assert.ok(!captured.args.join(" ").includes(DUMMY_SECRET));
  });
  it("surfaces rclone stderr bounded, without credential values", async () => {
    const runner = async () => {
      throw Object.assign(new Error("exit 1"), { stderr: "boom detail" });
    };
    const args = buildRcloneArgs({ confPath: CONF, operation: "ls", operands: ["gdrive:"] });
    await assert.rejects(
      runRclone(args, {
        confPath: CONF,
        remote: "gdrive",
        runner,
        env: {},
      }),
      (e) => {
        assert.match(e.message, /rclone ls failed for remote "gdrive": boom detail/);
        assert.ok(!e.message.includes(DUMMY_SECRET));
        return true;
      },
    );
  });
  it("missing binary names the binary and the fix", async () => {
    const runner = async () => {
      throw Object.assign(new Error("spawn ENOENT"), { code: "ENOENT" });
    };
    const args = buildRcloneArgs({ confPath: CONF, operation: "ls", operands: ["gdrive:"] });
    await assert.rejects(
      runRclone(args, { confPath: CONF, remote: "gdrive", runner, env: { RCLONE_BIN: "rclone-missing" } }),
      /rclone binary not found \(rclone-missing\)/,
    );
  });
});
