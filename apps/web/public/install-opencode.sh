#!/usr/bin/env bash
# Install the better-toolkits layer for OpenCode (harness already installed).
# One-liner: curl -fsSL https://toolkits.chimeranext.dev/install-opencode.sh | bash
# What it does: adds the HTTP skills catalog to ~/.config/opencode/opencode.json
# and installs the hooks (stderr / bilingual / code-smells).
set -euo pipefail

CONFIG_DIR="${OPENCODE_CONFIG_DIR:-${HOME}/.config/opencode}"
CONFIG="${CONFIG_DIR}/opencode.json"
CATALOG="https://toolkits.chimeranext.dev/opencode/skills/"

echo "[opencode] config: ${CONFIG}"
mkdir -p "${CONFIG_DIR}"

# 1. Ensure the catalog URL is in the "skills" array (idempotent JSON edit).
# shellcheck disable=SC2016  # $schema must stay literal (not expanded) in the JSON
if [ ! -f "${CONFIG}" ]; then
	printf '{\n  "$schema": "https://opencode.ai/config.json",\n  "skills": ["%s"]\n}\n' "${CATALOG}" >"${CONFIG}"
	echo "[opencode] created config with skills catalog"
else
	python3 - "${CONFIG}" "${CATALOG}" <<'PY'
import json, sys
path, url = sys.argv[1], sys.argv[2]
with open(path, encoding="utf-8") as fh:
    doc = json.load(fh)
skills = doc.get("skills") or []
if url not in skills:
    skills.append(url)
doc["skills"] = skills
with open(path, "w", encoding="utf-8") as fh:
    json.dump(doc, fh, indent=2)
    fh.write("\n")
PY
	echo "[opencode] skills catalog added to config"
fi

# 2. Hooks: install tool-use guards (stderr/bilingual fallback) via the shared script.
if [ -f "shared/bootstrap/scripts/install-tooluse-guards.sh" ]; then
	bash shared/bootstrap/scripts/install-tooluse-guards.sh
	echo "[opencode] tool-use guards installed"
else
	echo "[opencode] WARN: install-tooluse-guards.sh not found in cwd (run from repo root)"
fi

# 3. Install the better-toolkits MCP servers globally (repo-independent).
# Each server ships as an asset on the site; we copy it to a fixed global path
# and run `npm ci` so it works without a clone.
MCP_BASE="https://toolkits.chimeranext.dev/mcp"
MCP_DEST="${HOME}/.agents/mcp"
MCP_SERVERS="notion-multi-workspace linear-multi-workspace slack-multi-workspace posthog-multi-workspace social-media-ads-mcp stitch-multi-workspace google-workspace-apps devtools-e2e-browser a2a-bridge"

mkdir -p "${MCP_DEST}"

for server in ${MCP_SERVERS}; do
	dest="${MCP_DEST}/${server}"
	if [ -d "${dest}/node_modules" ] && [ -f "${dest}/package.json" ]; then
		echo "[opencode] MCP ${server} already installed at ${dest}"
		continue
	fi
	echo "[opencode] installing MCP server: ${server}"
	mkdir -p "${dest}"
	if curl -fsSL "${MCP_BASE}/${server}.tar.gz" -o "${dest}/server.tar.gz"; then
		tar -xzf "${dest}/server.tar.gz" -C "${dest}"
		rm -f "${dest}/server.tar.gz"
		if [ -f "${dest}/package.json" ]; then
			( cd "${dest}" && npm ci --no-audit --no-fund --silent )
		fi
		echo "[opencode] MCP ${server} installed at ${dest}"
	else
		echo "[opencode] WARN: failed to download MCP server ${server}"
	fi
done

# 4. Register the 5 MCP servers in the global opencode.json (idempotent).
if [ -f "${CONFIG}" ]; then
	python3 - "${CONFIG}" "${MCP_DEST}" <<'PY'
import json, sys
path, dest = sys.argv[1], sys.argv[2]
with open(path, encoding="utf-8") as fh:
    doc = json.load(fh)
servers = doc.setdefault("mcp", {}).setdefault("servers", {})
servers.setdefault("notion-multi-workspace", {
    "type": "local", "pool": true,
    "command": ["node", dest + "/notion-multi-workspace/server.js"],
    "environment": {"NOTION_API_KEY": "{env:NOTION_API_KEY}"},
})
servers.setdefault("linear-multi-workspace", {
    "type": "local", "pool": true,
    "command": ["node", dest + "/linear-multi-workspace/server.js"],
    "environment": {"LINEAR_API_KEY": "{env:LINEAR_API_KEY}"},
})
servers.setdefault("slack-multi-workspace", {
    "type": "local", "pool": true,
    "command": ["node", dest + "/slack-multi-workspace/server.js"],
    "environment": {"SLACK_BOT_TOKEN": "{env:SLACK_BOT_TOKEN}"},
})
servers.setdefault("posthog-multi-workspace", {
    "type": "local", "pool": true,
    "command": ["node", dest + "/posthog-multi-workspace/server.js"],
    "environment": {
        "POSTHOG_HOST": "{env:POSTHOG_HOST}",
        "POSTHOG_PERSONAL_API_KEY": "{env:POSTHOG_PERSONAL_API_KEY}",
        "POSTHOG_PROJECT_ID": "{env:POSTHOG_PROJECT_ID}",
    },
})
servers.setdefault("ads-multi-workspace", {
    "type": "local", "pool": true,
    "command": ["npx", "-y", "tsx", dest + "/social-media-ads-mcp/src/server.ts"],
})
servers.setdefault("stitch-multi-workspace", {
    "type": "local", "pool": true,
    "command": ["node", dest + "/stitch-multi-workspace/server.js"],
    "environment": {
        "STITCH_GCP_PROJECT": "{env:STITCH_GCP_PROJECT}",
        "STITCH_PROJECT_ID": "{env:STITCH_PROJECT_ID}",
    },
})
servers.setdefault("google-multi-workspace", {
    "type": "local", "pool": true,
    "command": ["node", dest + "/google-workspace-apps/server.js"],
})
servers.setdefault("devtools-e2e-browser", {
    "type": "local", "pool": true,
    "command": ["node", dest + "/devtools-e2e-browser/server.js"],
    "environment": {"BROWSER_CDP_URL": "{env:BROWSER_CDP_URL}"},
})
servers.setdefault("a2a-bridge", {
    "type": "local", "pool": true,
    "command": ["node", dest + "/a2a-bridge/server.js"],
})
with open(path, "w", encoding="utf-8") as fh:
    json.dump(doc, fh, indent=2)
    fh.write("\n")
PY
	echo "[opencode] MCP servers registered in ${CONFIG}"
fi

# 5. Provision a2a-bridge config template (non-secret; never overwrites).
A2A_BRIDGE_CONFIG="${HOME}/.agents/a2a-bridge.toml"
mkdir -p "${HOME}/.agents"
if [ ! -f "${A2A_BRIDGE_CONFIG}" ]; then
	cat > "${A2A_BRIDGE_CONFIG}" <<'A2ATOML'
# a2a-bridge config (non-secret). Secrets stay in ~/.agents/secrets.env.
# Peer A2A base URL (the other machine).
peer_url = "http://127.0.0.1:8001"
# Secret key name in secrets.env (non-secret pointer). Runtime reads the
# secret and derives the auth header. Never store the secret here.
auth_secret_key = "%HOSTNAME%_MCP_A2A_WAKE_TOKEN"
# Non-secret header format. {secret} is replaced at runtime.
auth_header_name = "X-A2A-Wake-Token"
auth_header_format = "{secret}"
A2ATOML
	echo "[opencode] a2a-bridge config template written to ${A2A_BRIDGE_CONFIG}"
else
	echo "[opencode] a2a-bridge config exists at ${A2A_BRIDGE_CONFIG} (not overwritten)"
fi

echo "[opencode] done. Restart OpenCode to load the catalog and MCP servers."
