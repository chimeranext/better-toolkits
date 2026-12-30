#!/usr/bin/env bash
# Install the better-toolkits layer for Pi (harness already installed).
# One-liner: curl -fsSL https://toolkits.chimeranext.dev/install-pi.sh | bash
# What it does: installs the shared skills, the better-toolkits MCP server
# assets, and registers the servers in ~/.pi/agent/mcp.json (Pi shape).
set -euo pipefail

PI_DIR="${PI_CODING_AGENT_DIR:-${HOME}/.pi/agent}"
MCP_JSON="${PI_DIR}/mcp.json"
MCP_BASE="https://toolkits.chimeranext.dev/mcp"
MCP_DEST="${HOME}/.agents/mcp"
MCP_SERVERS="notion-multi-workspace linear-multi-workspace slack-multi-workspace posthog-multi-workspace social-media-ads-mcp stitch-multi-workspace google-workspace-apps"

echo "[pi] agent dir: ${PI_DIR}"
PI_BIN=$(command -v pi || true)
if [ -z "${PI_BIN}" ]; then
	echo "[pi] ERROR: pi not found in PATH. Install Pi first (https://pi.dev)."
	echo "[pi] Then re-run: curl -fsSL https://toolkits.chimeranext.dev/install-pi.sh | bash"
	exit 1
fi
mkdir -p "${PI_DIR}"

# 1. Shared skills: Pi discovers ~/.agents/skills and ~/.pi/agent/skills.
NPX_BIN=$(command -v npx || true)
if [ -n "${NPX_BIN}" ]; then
	npx -y skills add chimeranext/better-toolkits --all -g || \
		echo "[pi] WARN: skills install failed. Run: npx skills add chimeranext/better-toolkits --all -g"
else
	echo "[pi] WARN: npx not found. Install skills later: npx skills add chimeranext/better-toolkits --all -g"
fi

# 2. MCP server assets at the shared global path.
mkdir -p "${MCP_DEST}"
for server in ${MCP_SERVERS}; do
	dest="${MCP_DEST}/${server}"
	if [ -d "${dest}/node_modules" ] && [ -f "${dest}/package.json" ]; then
		echo "[pi] MCP ${server} already installed at ${dest}"
		continue
	fi
	echo "[pi] installing MCP server: ${server}"
	mkdir -p "${dest}"
	if curl -fsSL "${MCP_BASE}/${server}.tar.gz" -o "${dest}/server.tar.gz"; then
		tar -xzf "${dest}/server.tar.gz" -C "${dest}"
		rm -f "${dest}/server.tar.gz"
		if [ -f "${dest}/package.json" ]; then
			( cd "${dest}" && npm ci --no-audit --no-fund --silent )
		fi
		echo "[pi] MCP ${server} installed at ${dest}"
	else
		echo "[pi] WARN: failed to download MCP server ${server}"
	fi
done

# 3. Register the servers in ~/.pi/agent/mcp.json (Pi shape, idempotent).
python3 - "${MCP_JSON}" "${MCP_DEST}" <<'PY'
import json
import pathlib
import sys

path = pathlib.Path(sys.argv[1])
dest = sys.argv[2]
doc = {}
if path.exists():
    doc = json.loads(path.read_text(encoding="utf-8"))
doc.setdefault("$schema", "https://pi.dev/schemas/mcp.schema.json")
servers = doc.setdefault("mcpServers", {})

canonical = {
    "notion-multi-workspace": {
        "command": ["node", dest + "/notion-multi-workspace/server.js"],
        "environment": {"NOTION_API_KEY": "{env:NOTION_API_KEY}"},
    },
    "linear-multi-workspace": {
        "command": ["node", dest + "/linear-multi-workspace/server.js"],
        "environment": {"LINEAR_API_KEY": "{env:LINEAR_API_KEY}"},
    },
    "slack-multi-workspace": {
        "command": ["node", dest + "/slack-multi-workspace/server.js"],
        "environment": {"SLACK_BOT_TOKEN": "{env:SLACK_BOT_TOKEN}"},
    },
    "posthog-multi-workspace": {
        "command": ["node", dest + "/posthog-multi-workspace/server.js"],
        "environment": {
            "POSTHOG_HOST": "{env:POSTHOG_HOST}",
            "POSTHOG_PERSONAL_API_KEY": "{env:POSTHOG_PERSONAL_API_KEY}",
            "POSTHOG_PROJECT_ID": "{env:POSTHOG_PROJECT_ID}",
        },
    },
    "ads-multi-workspace": {
        "command": ["npx", "-y", "tsx", dest + "/social-media-ads-mcp/src/server.ts"],
        "environment": {},
    },
    "stitch-multi-workspace": {
        "command": ["node", dest + "/stitch-multi-workspace/server.js"],
        "environment": {
            "STITCH_GCP_PROJECT": "{env:STITCH_GCP_PROJECT}",
            "STITCH_PROJECT_ID": "{env:STITCH_PROJECT_ID}",
        },
    },
    "google-multi-workspace": {
        "command": ["node", dest + "/google-workspace-apps/server.js"],
        "environment": {},
    },
}

for name, spec in canonical.items():
    cmd = list(spec["command"])
    entry = {"command": cmd[0]}
    if len(cmd) > 1:
        entry["args"] = cmd[1:]
    env = {
        k: v.replace("{env:", "${").replace("}", "}")
        for k, v in spec["environment"].items()
    }
    if env:
        entry["env"] = env
    servers.setdefault(name, entry)

path.write_text(json.dumps(doc, indent=2) + "\n", encoding="utf-8")
print(f"[pi] {len(canonical)} MCP servers registered in {path}")
PY

echo "[pi] done. Run 'pi mcp list' to verify the servers."
