#!/usr/bin/env bash
# Install the better-toolkits layer for OpenCode (harness already installed).
# One-liner: curl -fsSL https://toolkits.chimeranext.dev/install-opencode.sh | bash
# What it does: adds the HTTP skills catalog to ~/.config/opencode/opencode.json,
# installs the hooks (stderr / bilingual / code-smells) and the Better agent
# profile (agents/better.md), then installs and registers the MCP servers.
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

# 3. Agent profile: install the Better agent (better.md) so it shows up in the
# OpenCode agent cycle (Shift+Tab). Inside a clone, run the canonical sync
# script (it generates the per-harness profile). Outside a clone, fetch the
# canonical profile directly: for the opencode harness the generated profile
# is byte-identical to the canonical file.
AGENTS_DIR="${CONFIG_DIR}/agents"
mkdir -p "${AGENTS_DIR}"
if [ -f "shared/bootstrap/scripts/sync-better-profile.sh" ] && [ "${CONFIG_DIR}" = "${HOME}/.config/opencode" ]; then
	bash shared/bootstrap/scripts/sync-better-profile.sh --harness opencode
	echo "[opencode] better agent profile installed at ${AGENTS_DIR}/better.md"
elif curl -fsSL "https://raw.githubusercontent.com/chimeranext/better-toolkits/dev/shared/bootstrap/agents/better.md" -o "${AGENTS_DIR}/better.md.tmp"; then
	mv "${AGENTS_DIR}/better.md.tmp" "${AGENTS_DIR}/better.md"
	echo "[opencode] better agent profile installed at ${AGENTS_DIR}/better.md"
else
	rm -f "${AGENTS_DIR}/better.md.tmp"
	echo "[opencode] WARN: failed to install better agent profile"
fi

# 4. Install the better-toolkits MCP servers globally (repo-independent).
# Each server ships as an asset on the site; we copy it to a fixed global path
# and run `npm ci` so it works without a clone.
MCP_BASE="https://toolkits.chimeranext.dev/mcp"
MCP_DEST="${HOME}/.local/share/better-toolkits/mcp"
MCP_SERVERS="notion-chimeranext linear-chimeranext slack-chimeranext posthog-chimeranext social-media-ads-mcp stitch-chimeranext google-workspace-apps devtools-e2e-browser"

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

# 5. Register the MCP servers in the global opencode.json (idempotent).
if [ -f "${CONFIG}" ]; then
	python3 - "${CONFIG}" "${MCP_DEST}" <<'PY'
import json, os, sys
path, dest = sys.argv[1], sys.argv[2]
with open(path, encoding="utf-8") as fh:
    doc = json.load(fh)
servers = doc.setdefault("mcp", {}).setdefault("servers", {})
servers.setdefault("notion-multi-workspace", {
    "type": "local", "pool": True,
    "command": ["node", dest + "/notion-chimeranext/server.js"],
    "environment": {"NOTION_API_KEY": "{env:NOTION_API_KEY}"},
})
servers.setdefault("linear-multi-workspace", {
    "type": "local", "pool": True,
    "command": ["node", dest + "/linear-chimeranext/server.js"],
    "environment": {"LINEAR_API_KEY": "{env:LINEAR_API_KEY}"},
})
servers.setdefault("slack-multi-workspace", {
    "type": "local", "pool": True,
    "command": ["node", dest + "/slack-chimeranext/server.js"],
    "environment": {"SLACK_BOT_TOKEN": "{env:SLACK_BOT_TOKEN}"},
})
servers.setdefault("posthog-multi-workspace", {
    "type": "local", "pool": True,
    "command": ["node", dest + "/posthog-chimeranext/server.js"],
    "environment": {
        "POSTHOG_HOST": "{env:POSTHOG_HOST}",
        "POSTHOG_PERSONAL_API_KEY": "{env:POSTHOG_PERSONAL_API_KEY}",
        "POSTHOG_PROJECT_ID": "{env:POSTHOG_PROJECT_ID}",
    },
})
servers.setdefault("ads-multi-workspace", {
    "type": "local", "pool": True,
    "command": ["npx", "-y", "tsx", dest + "/social-media-ads-mcp/src/server.ts"],
})
servers.setdefault("stitch-multi-workspace", {
    "type": "local", "pool": True,
    "command": ["node", dest + "/stitch-chimeranext/server.js"],
    "environment": {
        "STITCH_GCP_PROJECT": "{env:STITCH_GCP_PROJECT}",
        "STITCH_PROJECT_ID": "{env:STITCH_PROJECT_ID}",
    },
})
servers.setdefault("google-multi-workspace", {
    "type": "local", "pool": True,
    "command": ["node", dest + "/google-workspace-apps/server.js"],
})
# Only register the browser devtools server when its tarball actually
# downloaded; a 404 asset must not leave a dangling registration behind.
if os.path.isfile(dest + "/devtools-e2e-browser/server.js"):
    servers.setdefault("devtools-e2e-browser", {
        "type": "local", "pool": True,
        "command": ["node", dest + "/devtools-e2e-browser/server.js"],
        "environment": {"BROWSER_CDP_URL": "{env:BROWSER_CDP_URL}"},
    })
with open(path, "w", encoding="utf-8") as fh:
    json.dump(doc, fh, indent=2)
    fh.write("\n")
PY
	echo "[opencode] 7 MCP servers registered in ${CONFIG}"
fi

echo "[opencode] done. Restart OpenCode to load the catalog, the better agent profile, and MCP servers."
