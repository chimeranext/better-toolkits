#!/usr/bin/env pwsh
# setup-pi.ps1 - derive Pi auth/settings/models from local SSOT (Windows wrapper).
#
# Sources (SSOT):
#   - ~/.agents/llm-providers.toml  (non-secret: provider/model/api_key_env/base_url)
#   - ~/.agents/secrets.env         (secret values, mode 0600; NEVER printed)
#
# Writes (Pi agent dir, default ~/.pi/agent):
#   - auth.json     API key credential for every SSOT provider with a resolvable key
#   - settings.json defaultProvider/defaultModel derived from llm-providers.toml;
#                   enabledModels is removed so model cycling spans all providers
#   - models.json   custom provider baseUrl/api and ranking model ids (no secrets)
#
# Usage:
#   setup-pi.ps1 [-DryRun] [-Check] [-Provider <name>] [-Model <id>]
#                [-Config <path>] [-AgentDir <dir>]

[CmdletBinding()]
param(
  [switch]$DryRun,
  [switch]$Check,
  [string]$Provider = "",
  [string]$Model = "",
  [string]$Config = $(if ($env:LLM_PROVIDERS_FILE) { $env:LLM_PROVIDERS_FILE } else { Join-Path $HOME ".agents/llm-providers.toml" }),
  [string]$AgentDir = $(if ($env:PI_CODING_AGENT_DIR) { $env:PI_CODING_AGENT_DIR } else { Join-Path $HOME ".pi/agent" })
)

$ErrorActionPreference = "Stop"

$bash = Join-Path $PSScriptRoot "setup-pi.sh"
if (-not (Test-Path $bash)) {
  Write-Error "setup-pi.ps1: missing sibling script: $bash"
  exit 2
}

# Prefer bash if available (Git Bash / WSL / MSYS2); otherwise run python logic directly via python.
$bashCmd = Get-Command bash -ErrorAction SilentlyContinue
if ($bashCmd) {
  $argsList = @()
  if ($DryRun) { $argsList += "--dry-run" }
  if ($Check) { $argsList += "--check" }
  if ($Provider) { $argsList += @("--provider", $Provider) }
  if ($Model) { $argsList += @("--model", $Model) }
  if ($Config) { $argsList += @("--config", $Config) }
  if ($AgentDir) { $argsList += @("--agent-dir", $AgentDir) }
  & $bashCmd.Source $bash @argsList
  exit $LASTEXITCODE
}

# Fallback: invoke python directly with the embedded logic is not bundled; require bash or python+sh.
$py = Get-Command python3 -ErrorAction SilentlyContinue
if (-not $py) { $py = Get-Command python -ErrorAction SilentlyContinue }
if (-not $py) {
  Write-Error "setup-pi.ps1: need bash or python to run setup-pi.sh"
  exit 2
}

# Run the bash script via python is not possible; ask user to use Git Bash.
Write-Error "setup-pi.ps1: bash not found. Run setup-pi.sh from Git Bash/WSL, or install bash."
exit 2
