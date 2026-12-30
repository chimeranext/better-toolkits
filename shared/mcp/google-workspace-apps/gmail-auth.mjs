#!/usr/bin/env node
/**
 * One-time Gmail OAuth setup for google-multi-workspace.
 *
 * Flow: start a loopback listener on 127.0.0.1 (ephemeral port), print the
 * Google consent URL, open it in the user's normal browser when possible,
 * receive the authorization code, exchange it, verify the account with the
 * Gmail profile, and store the refresh token at
 * ~/.config/google-workspace/gmail-tokens/<account>.json (dir 0700,
 * file 0600). No secret or token value is printed.
 *
 * Prerequisite (one time, in Google Cloud Console, in this order):
 *   1. Configure the OAuth consent screen (Google Auth platform > Branding):
 *      app name, support email, Audience = External for a personal
 *      @gmail.com account, developer contact email, and accept the Google
 *      API Services User Data Policy at Finish. Add your own address as a
 *      test user while the app stays in Testing mode (refresh tokens then
 *      expire after 7 days; re-run this CLI or publish the app).
 *   2. Add only the gmail.modify scope under Data Access (minimum scope).
 *   3. Enable the Gmail API: APIs & Services > Library > Gmail API > Enable,
 *      on the project that owns the client in
 *      ~/.config/google-workspace/google-oauth-client.json.
 *   4. Create a Desktop-app OAuth client. If an AI agent will use it, tick
 *      "Use this client for an AI-powered agent" at creation time (it cannot
 *      be changed later; use a separate client for the MCP when needed).
 *      Save its JSON to that path. Re-download it if missing or misshaped.
 *
 * Usage:
 *   node gmail-auth.mjs --expect lapc20081996@gmail.com
 *   node gmail-auth.mjs [--account email] [--client path] [--tokens-dir path]
 */
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { google } from "googleapis";
import {
  GMAIL_SCOPE,
  gmailTokensDir,
  loadOAuthClient,
  getProfile,
} from "./gmail.js";

function parseArgs(argv) {
  const args = { expect: "", account: "", client: "", tokensDir: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--expect") args.expect = argv[++i] || "";
    else if (a === "--account") args.account = argv[++i] || "";
    else if (a === "--client") args.client = argv[++i] || "";
    else if (a === "--tokens-dir") args.tokensDir = argv[++i] || "";
    else if (a === "--help" || a === "-h") args.help = true;
    else if (a.startsWith("--")) throw new Error(`Unknown flag: ${a}`);
  }
  return args;
}

const HELP = `Gmail OAuth setup for google-multi-workspace

One-time prerequisite (Google Cloud Console, in this order):
  1. Configure the OAuth consent screen (Google Auth platform > Branding):
     app name, support email, Audience External for a personal @gmail.com
     account, contact email, finish by accepting the Google API Services
     User Data Policy. Add your own address as a test user while Testing
     (refresh tokens expire after 7 days in Testing; re-run this CLI or
     publish the app).
  2. Data Access: add only https://www.googleapis.com/auth/gmail.modify.
  3. Enable the Gmail API (APIs & Services > Library > Gmail API > Enable)
     on the project that owns the Desktop OAuth client in
     ~/.config/google-workspace/google-oauth-client.json
     (override with GOOGLE_OAUTH_CLIENT_JSON or --client).
  4. Client type "Desktop app". If an AI agent will use it, tick "Use this
     client for an AI-powered agent" at creation (cannot change later).

Usage:
  node gmail-auth.mjs --expect you@gmail.com [--account email] [--client path]

Then open the printed URL in your normal browser, sign in as the expected
account, and approve the gmail.modify scope. The token is stored under
~/.config/google-workspace/gmail-tokens/<account>.json (mode 0600).
`;

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(HELP);
    return;
  }
  const { clientId, clientSecret } = loadOAuthClient({
    clientPath: args.client || undefined,
  });
  const tokensDir = gmailTokensDir(process.env, args.tokensDir || undefined);
  const state = randomBytes(16).toString("hex");

  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address();
  const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;
  const oauth2 = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  const url = oauth2.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [GMAIL_SCOPE],
    state,
  });

  process.stdout.write(
    `Open this URL in your NORMAL browser (not an automated one), sign in${
      args.expect ? ` as ${args.expect}` : ""
    }, and approve access:\n\n${url}\n\nWaiting for Google consent (5 minutes)...\n`,
  );
  execFile("xdg-open", [url], () => {}); // best effort; the printed URL is the fallback

  try {
    const code = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Timed out waiting for consent")), 5 * 60 * 1000);
      server.on("request", (req, res) => {
        const u = new URL(req.url, redirectUri);
        const done = (status, text) => {
          clearTimeout(timer);
          res.writeHead(status, { "content-type": "text/plain; charset=utf-8" });
          res.end(text);
        };
        if (u.pathname !== "/oauth2callback") return done(404, "not found");
        if (u.searchParams.get("state") !== state) return done(400, "state mismatch"), reject(new Error("State mismatch"));
        const err = u.searchParams.get("error");
        if (err) {
          done(400, `Google returned error: ${err}`);
          return reject(new Error(`Google consent error: ${err}`));
        }
        const c = u.searchParams.get("code");
        if (!c) return done(400, "missing code"), reject(new Error("Missing authorization code"));
        done(200, "Gmail authorization received. You can close this tab and return to the terminal.");
        resolve(c);
      });
    });

    const { tokens } = await oauth2.getToken(code);
    if (!tokens.refresh_token) {
      throw new Error("Google did not return a refresh token. Re-run setup (prompt=consent is already set).");
    }
    oauth2.setCredentials(tokens);
    const gmail = google.gmail({ version: "v1", auth: oauth2 });
    const profile = await getProfile(gmail);
    const profileEmail = (profile.emailAddress || "").toLowerCase();
    const expect = args.expect.trim().toLowerCase();
    if (expect && profileEmail !== expect) {
      throw new Error(
        `Account mismatch: consent completed as ${profileEmail || "(unknown)"}, expected ${expect}. Token NOT saved. Re-run and sign in as ${expect}.`,
      );
    }
    const accountName = (args.account.trim().toLowerCase() || expect || profileEmail);
    if (!accountName) throw new Error("Could not determine the account email from the Gmail profile. Pass --account.");
    if (!existsSync(tokensDir)) mkdirSync(tokensDir, { recursive: true, mode: 0o700 });
    const tokenPath = join(tokensDir, `${accountName}.json`);
    const stored = {};
    for (const k of ["access_token", "refresh_token", "scope", "token_type", "expiry_date"]) {
      if (tokens[k] !== undefined) stored[k] = tokens[k];
    }
    writeFileSync(tokenPath, JSON.stringify(stored, null, 2), { mode: 0o600 });
    process.stdout.write(`OK: Gmail token saved for ${accountName} at ${tokenPath} (mode 0600). No secret was printed.\n`);
  } finally {
    server.close();
  }
}

main().catch((e) => {
  process.stdout.write(`gmail-auth failed: ${e.message}\n`);
  process.exitCode = 1;
});
