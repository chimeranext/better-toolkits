# Install the better-toolkits layer for OpenCode (harness already installed).
# One-liner (PowerShell): irm https://toolkits.chimeranext.dev/install-opencode.ps1 | iex
$ErrorActionPreference = "Stop"

$configDir = if ($env:OPENCODE_CONFIG_DIR) { $env:OPENCODE_CONFIG_DIR } else { Join-Path $HOME ".config/opencode" }
$config = Join-Path $configDir "opencode.json"
$catalog = "https://toolkits.chimeranext.dev/opencode/skills/"

New-Item -ItemType Directory -Force -Path $configDir | Out-Null
Write-Output "[opencode] config: $config"

if (-not (Test-Path $config)) {
  $doc = @{ '$schema' = "https://opencode.ai/config.json"; skills = @($catalog) }
  $doc | ConvertTo-Json -Depth 4 | Set-Content -Path $config -Encoding UTF8
  Write-Output "[opencode] created config with skills catalog"
} else {
  $doc = Get-Content $config -Raw | ConvertFrom-Json
  if ($doc.skills -notcontains $catalog) {
    $doc.skills += $catalog
    ($doc | ConvertTo-Json -Depth 6) | Set-Content -Path $config -Encoding UTF8
  }
  Write-Output "[opencode] skills catalog ensured"
}

# 5. Provision a2a-bridge config template (non-secret; never overwrites).
$a2aBridgeConfig = Join-Path $HOME ".agents/a2a-bridge.toml"
New-Item -ItemType Directory -Force -Path (Join-Path $HOME ".agents") | Out-Null
if (-not (Test-Path $a2aBridgeConfig)) {
  @"
# a2a-bridge config (non-secret). Secrets stay in ~/.agents/secrets.env.
# Peer A2A base URL (the other machine).
peer_url = "http://127.0.0.1:8001"
# Non-secret header format. {token} is replaced at runtime with the value
# read from secrets.env key %HOSTNAME%_MCP_A2A_WAKE_TOKEN.
auth_header_name = "X-A2A-Wake-Token"
auth_header_value_template = "{token}"
"@ | Set-Content -Path $a2aBridgeConfig -Encoding UTF8
  Write-Output "[opencode] a2a-bridge config template written to $a2aBridgeConfig"
} else {
  Write-Output "[opencode] a2a-bridge config exists at $a2aBridgeConfig (not overwritten)"
}

# 6. Provision non-secret SCS config templates (no secrets written).
function New-ScsConfig {
  [CmdletBinding(SupportsShouldProcess = $true)]
  param([string]$Name, [string]$Dir, [string]$File, [string]$Content)
  New-Item -ItemType Directory -Force -Path $Dir | Out-Null
  if (-not (Test-Path $File)) {
    if ($PSCmdlet.ShouldProcess($File, "Create $Name config template")) {
      $Content | Set-Content -Path $File -Encoding UTF8
      Write-Output "[opencode] created $Name config template: $File"
    }
  } else {
    Write-Output "[opencode] $Name config exists: $File"
  }
}
New-ScsConfig -Name "linear-multi-workspace" -Dir (Join-Path $HOME ".config/linear") -File (Join-Path $HOME ".config/linear/credentials.toml") -Content @"
# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

LINEAR_WORKSPACE01 = "myworkspace"
"@
New-ScsConfig -Name "notion-multi-workspace" -Dir (Join-Path $HOME ".config/notion") -File (Join-Path $HOME ".config/notion/credentials.toml") -Content @"
# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

NOTION_WORKSPACE01 = "myworkspace"
"@
New-ScsConfig -Name "slack-multi-workspace" -Dir (Join-Path $HOME ".config/slack") -File (Join-Path $HOME ".config/slack/credentials.toml") -Content @"
# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

SLACK_WORKSPACE01 = "myworkspace"
"@
New-ScsConfig -Name "posthog-multi-workspace" -Dir (Join-Path $HOME ".config/posthog") -File (Join-Path $HOME ".config/posthog/credentials.toml") -Content @"
# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer + non-secret host/project. secrets.env: secret only.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

POSTHOG_WORKSPACE01 = "myworkspace"
myworkspace_host = "http://localhost:8000"
myworkspace_project_id = "1"
"@
New-ScsConfig -Name "stitch-multi-workspace" -Dir (Join-Path $HOME ".config/stitch") -File (Join-Path $HOME ".config/stitch/credentials.toml") -Content @"
# Non-secret config only (SCS). Stitch mints access token via gcloud per call.
# TOML: slot -> alias pointer + non-secret project config.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

STITCH_WORKSPACE01 = "myworkspace"
myworkspace_gcp_project = "123456789012"
myworkspace_project_id = "stitch-project-id"
"@
New-ScsConfig -Name "ads-multi-workspace" -Dir (Join-Path $HOME ".config/ads") -File (Join-Path $HOME ".config/ads/credentials.toml") -Content @"
# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

ADS_WORKSPACE01 = "myworkspace"
"@
New-ScsConfig -Name "google-multi-workspace" -Dir (Join-Path $HOME ".config/google-workspace") -File (Join-Path $HOME ".config/google-workspace/remotes.toml") -Content @"
# Non-secret config only. Maps alias -> rclone remote name.
# Secrets stay in rclone.conf; Gmail tokens stay in gmail-tokens/<account>.json.
default = "personal"
personal = "gdrive-personal"
"@

Write-Output "[opencode] done. Restart OpenCode to load the catalog."
