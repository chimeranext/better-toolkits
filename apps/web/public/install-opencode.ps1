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
# Secret key name in secrets.env (non-secret pointer). Runtime reads the
# secret and derives the auth header. Never store the secret here.
auth_secret_key = "%HOSTNAME%_MCP_A2A_WAKE_TOKEN"
# Non-secret header format. {secret} is replaced at runtime.
auth_header_name = "X-A2A-Wake-Token"
auth_header_format = "{secret}"
"@ | Set-Content -Path $a2aBridgeConfig -Encoding UTF8
  Write-Output "[opencode] a2a-bridge config template written to $a2aBridgeConfig"
} else {
  Write-Output "[opencode] a2a-bridge config exists at $a2aBridgeConfig (not overwritten)"
}

Write-Output "[opencode] done. Restart OpenCode to load the catalog." 
