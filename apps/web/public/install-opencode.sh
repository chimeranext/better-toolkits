#!/usr/bin/env bash
# Install the better-toolkits layer for OpenCode (harness already installed).
# One-liner: curl -fsSL https://toolkits.chimeranext.dev/install-opencode.sh | bash
# What it does: adds the HTTP skills catalog to ~/.config/opencode/opencode.json,
# installs the hooks (stderr / bilingual / code-smells) and the Better agent
# profile (agents/better.md), creates empty credential file skeletons (no
# secret values), installs the Wrangler CLI, then installs and registers
# the MCP servers (including devtools-e2e-browser).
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

# 4. Credential skeletons: create empty credential files (comments only, no
# values) when absent, mode 0600. Existing files are never overwritten and
# this step never writes a secret value; fill your own tokens in your own
# terminal (see the per-service paths in the Better agent profile). Per-service
# TOML templates are provisioned in section 9. Also
# source secrets.env from existing shell rc files, mirroring the CLI setup
# shell-env step; rc files are never created here.
SECRETS_ENV="${HOME}/.agents/secrets.env"
create_credential_skeleton() {
	skeleton_path="$1"
	skeleton_note="$2"
	if [ -e "${skeleton_path}" ]; then
		echo "[opencode] credential file already exists (left untouched): ${skeleton_path}"
	else
		mkdir -p "$(dirname "${skeleton_path}")"
		printf '# %s\n# Fill in your own values in your terminal. This installer never writes secrets.\n' "${skeleton_note}" >"${skeleton_path}"
		chmod 600 "${skeleton_path}"
		echo "[opencode] credential skeleton created: ${skeleton_path}"
	fi
}
create_credential_skeleton "${SECRETS_ENV}" "Shell env for OpenCode MCP {env:} secrets. One KEY=value per line."
SECRETS_LINE="[ -f \"${SECRETS_ENV}\" ] && source \"${SECRETS_ENV}\""
for rc in "${HOME}/.bashrc" "${HOME}/.zshrc"; do
	if [ -f "${rc}" ]; then
		if grep -qxF "${SECRETS_LINE}" "${rc}"; then
			echo "[opencode] secrets.env already sourced in ${rc}"
		else
			printf '\n# OpenCode MCP secrets (ver better-toolkits: opencode-mcp-config)\n%s\n' "${SECRETS_LINE}" >>"${rc}"
			echo "[opencode] secrets.env sourced from ${rc}"
		fi
	fi
done

# 5. Wrangler CLI: install for the current user when missing. The install is
# user-local (no sudo, no root-owned global prefix): npm stores the package
# under the better-toolkits data dir and ~/.local/bin/wrangler links to it.
WRANGLER_PREFIX="${HOME}/.local/share/better-toolkits/wrangler-app"
if [ -n "$(command -v wrangler)" ]; then
	echo "[opencode] wrangler already installed: $(wrangler --version)"
elif [ -n "$(command -v npm)" ]; then
	mkdir -p "${HOME}/.local/bin" "${WRANGLER_PREFIX}"
	if npm install -g --prefix "${WRANGLER_PREFIX}" wrangler@latest --no-audit --no-fund --silent && [ -x "${WRANGLER_PREFIX}/bin/wrangler" ]; then
		ln -sf "${WRANGLER_PREFIX}/bin/wrangler" "${HOME}/.local/bin/wrangler"
		echo "[opencode] wrangler installed at ${HOME}/.local/bin/wrangler"
	elif npm install --prefix "${WRANGLER_PREFIX}" wrangler@latest --no-audit --no-fund --silent && [ -x "${WRANGLER_PREFIX}/node_modules/.bin/wrangler" ]; then
		ln -sf "${WRANGLER_PREFIX}/node_modules/.bin/wrangler" "${HOME}/.local/bin/wrangler"
		echo "[opencode] wrangler installed at ${HOME}/.local/bin/wrangler"
	else
		echo "[opencode] WARN: failed to install wrangler CLI"
	fi
else
	echo "[opencode] WARN: npm not found; wrangler CLI not installed"
fi

# 6. Install the better-toolkits MCP servers globally (repo-independent).
# Each server ships as an asset on the site; we copy it to a fixed global path
# and run `npm ci` so it works without a clone. Exception: devtools-e2e-browser
# has no published site tarball yet, so the loop installs it from the shared
# source tree (local clone or sparse fetch) instead of the site asset.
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
	# devtools-e2e-browser: the site tarball asset is not published yet, so
	# install from the shared source instead. Inside a clone, copy the local
	# source tree. Outside a clone, sparse-fetch only that directory.
	if [ "${server}" = "devtools-e2e-browser" ]; then
		src_dir=""
		devtools_tmp=""
		if [ -f "shared/mcp/devtools-e2e-browser/server.js" ]; then
			src_dir="shared/mcp/devtools-e2e-browser"
		elif [ -n "$(command -v git)" ]; then
			devtools_tmp="$(mktemp -d)"
			if git clone --depth 1 --filter=blob:none --sparse --branch dev https://github.com/chimeranext/better-toolkits.git "${devtools_tmp}/repo" && git -C "${devtools_tmp}/repo" sparse-checkout set shared/mcp/devtools-e2e-browser && [ -f "${devtools_tmp}/repo/shared/mcp/devtools-e2e-browser/server.js" ]; then
				src_dir="${devtools_tmp}/repo/shared/mcp/devtools-e2e-browser"
			else
				echo "[opencode] WARN: could not fetch devtools-e2e-browser source from GitHub"
			fi
		fi
		if [ -n "${src_dir}" ]; then
			echo "[opencode] installing MCP server: ${server} (from shared source)"
			mkdir -p "${dest}"
			cp -r "${src_dir}/." "${dest}/"
			if [ -f "${dest}/package.json" ]; then
				( cd "${dest}" && npm ci --no-audit --no-fund --silent )
			fi
			echo "[opencode] MCP ${server} installed at ${dest}"
			if [ -n "${devtools_tmp}" ]; then
				rm -rf "${devtools_tmp}"
			fi
			continue
		fi
		if [ -n "${devtools_tmp}" ]; then
			rm -rf "${devtools_tmp}"
		fi
	fi
	echo "[opencode] installing MCP server: ${server}"
	mkdir -p "${dest}"
	if curl -fsSL "${MCP_BASE}/${server}.tar.gz" -o "${dest}/server.tar.gz"; then
		tar -xzf "${dest}/server.tar.gz" -C "${dest}"
		rm -f "${dest}/server.tar.gz"
		if [ -f "${dest}/package.json" ]; then
			if command -v pnpm >/dev/null 2>&1; then
				( cd "${dest}" && pnpm install --frozen-lockfile --silent )
			elif command -v npm >/dev/null 2>&1; then
				( cd "${dest}" && npm install --no-audit --no-fund --silent )
			else
				echo "[opencode] WARN: no package manager found for ${server}"
			fi
		fi
		echo "[opencode] MCP ${server} installed at ${dest}"
	else
		echo "[opencode] WARN: failed to download MCP server ${server}"
	fi
done

# 6b. LLM provider registry (non-secret). Secrets live in ~/.agents/secrets.env.
mkdir -p "${HOME}/.agents"
chmod 700 "${HOME}/.agents"
LLM_PROVIDERS_TOML="${HOME}/.agents/llm-providers.toml"
if [ ! -f "${LLM_PROVIDERS_TOML}" ]; then
	cat > "${LLM_PROVIDERS_TOML}" <<'TOML'
# Non-secret LLM provider registry.
# Secrets live only in the file named by [secrets].env_path (mode 0600).
# This file MUST NOT contain secret values.

[secrets]
env_path = "~/.agents/secrets.env"

[models]

[[models.ranking]]
provider = "cheaperinference"
model = "deepseek-v4.1-flash-1214"

[[models.ranking]]
provider = "nim"
model = "nvidia/nemotron-3-super-49b-v1"

[models.providers.cheaperinference]
base_url = "https://api.cheaperinference.com/v1"
api_key_env = "CHEAPERINFERENCE_API_KEY"

[models.providers.nim]
base_url = "https://integrate.api.nvidia.com/v1"
api_key_env = "NVIDIA_API_KEY"

[models.providers.omniroute]
base_url = "http://127.0.0.1:20128/v1"
api_key_env = "OMNIROUTE_API_KEY"
TOML
	chmod 644 "${LLM_PROVIDERS_TOML}"
	echo "[opencode] llm-providers.toml created at ${LLM_PROVIDERS_TOML}"
else
	echo "[opencode] llm-providers.toml already exists"
fi

# 7. Register the MCP servers in the global opencode.json (idempotent).
if [ -f "${CONFIG}" ]; then
	python3 - "${CONFIG}" "${MCP_DEST}" <<'PY'
import json, os, sys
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
    "type": "local", "pool": True,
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
# LLM provider integration (OpenAI-compatible). Secrets stay in ~/.agents/secrets.env.
providers = doc.setdefault("providers", {})
providers.setdefault("cheaperinference", {
    "name": "Cheaper Inference",
    "env": ["CHEAPERINFERENCE_API_KEY"],
    "package": "@opencode/ai/providers/openai-compatible",
    "settings": {"baseURL": "https://api.cheaperinference.com/v1"},
    "models": {
        "beam-contributor": {"name": "Beam Contributor (free)"},
        "flint-v1.1": {"name": "Flint v1.1 (free)"},
        "glyph-cluster": {"name": "Glyph Cluster (free)"},
        "nemotron-3.5-lightning-free": {"name": "Nemotron 3.5 Lightning (free)"},
        "raven-1": {"name": "Raven 1 (free)"},
        "s3-pro-free": {"name": "S3 Pro (free)"},
        "deepseek-v4.1-flash-1214": {"name": "DeepSeek V4.1 Flash"}
    }
})
providers.setdefault("omniroute", {
    "name": "OmniRoute (local gateway)",
    "env": ["OMNIROUTE_API_KEY"],
    "package": "@opencode/ai/providers/openai-compatible",
    "settings": {"baseURL": "http://127.0.0.1:20128/v1"},
    "models": {
        "cheaperinference/beam-contributor": {"name": "CI Beam via OmniRoute (free)"},
        "cheaperinference/nemotron-3.5-lightning-free": {"name": "CI Nemotron Lightning via OmniRoute (free)"}
    }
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

# 8. Provision a2a-bridge config template (non-secret; never overwrites).
A2A_BRIDGE_CONFIG="${HOME}/.agents/a2a-bridge.toml"
mkdir -p "${HOME}/.agents"
if [ ! -f "${A2A_BRIDGE_CONFIG}" ]; then
	cat > "${A2A_BRIDGE_CONFIG}" <<'A2ATOML'
# a2a-bridge config (non-secret). Secrets stay in ~/.agents/secrets.env.
# Peer A2A base URL (the other machine).
peer_url = "http://127.0.0.1:8001"
# Non-secret header format. {token} is replaced at runtime with the value
# read from secrets.env key %HOSTNAME%_MCP_A2A_WAKE_TOKEN.
auth_header_name = "X-A2A-Wake-Token"
auth_header_value_template = "{token}"
A2ATOML
	echo "[opencode] a2a-bridge config template written to ${A2A_BRIDGE_CONFIG}"
else
	echo "[opencode] a2a-bridge config exists at ${A2A_BRIDGE_CONFIG} (not overwritten)"
fi

# 9. Provision non-secret SCS config templates (no secrets written).
provision_scs_config() {
	local name="$1" dir="$2" file="$3" content="$4"
	mkdir -p "${dir}"
	if [ ! -f "${file}" ]; then
		printf '%s\n' "${content}" > "${file}"
		chmod 600 "${file}"
		echo "[opencode] created ${name} config template: ${file}"
	else
		echo "[opencode] ${name} config exists: ${file}"
	fi
}
provision_scs_config "linear-multi-workspace" "${HOME}/.config/linear" "${HOME}/.config/linear/credentials.toml" '# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

LINEAR_WORKSPACE01 = "myworkspace"'
provision_scs_config "notion-multi-workspace" "${HOME}/.config/notion" "${HOME}/.config/notion/credentials.toml" '# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

NOTION_WORKSPACE01 = "myworkspace"'
provision_scs_config "slack-multi-workspace" "${HOME}/.config/slack" "${HOME}/.config/slack/credentials.toml" '# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

SLACK_WORKSPACE01 = "myworkspace"'
provision_scs_config "posthog-multi-workspace" "${HOME}/.config/posthog" "${HOME}/.config/posthog/credentials.toml" '# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer + non-secret host/project. secrets.env: secret only.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

POSTHOG_WORKSPACE01 = "myworkspace"
myworkspace_host = "http://localhost:8000"
myworkspace_project_id = "1"'
provision_scs_config "stitch-multi-workspace" "${HOME}/.config/stitch" "${HOME}/.config/stitch/credentials.toml" '# Non-secret config only (SCS). Stitch mints access token via gcloud per call.
# TOML: slot -> alias pointer + non-secret project config.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

STITCH_WORKSPACE01 = "myworkspace"
myworkspace_gcp_project = "123456789012"
myworkspace_project_id = "stitch-project-id"'
provision_scs_config "ads-multi-workspace" "${HOME}/.config/ads" "${HOME}/.config/ads/credentials.toml" '# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

ADS_WORKSPACE01 = "myworkspace"'
provision_scs_config "google-multi-workspace" "${HOME}/.config/google-workspace" "${HOME}/.config/google-workspace/remotes.toml" '# Non-secret config only. Maps alias -> rclone remote name.
# Secrets stay in rclone.conf; Gmail tokens stay in gmail-tokens/<account>.json.
default = "personal"
personal = "gdrive-personal"'

echo "[opencode] done. Restart OpenCode to load the catalog, the better agent profile, and MCP servers."
