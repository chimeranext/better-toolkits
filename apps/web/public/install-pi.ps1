# Install the better-toolkits layer for Pi (harness already installed).
# One-liner (PowerShell): irm https://toolkits.chimeranext.dev/install-pi.ps1 | iex
$ErrorActionPreference = "Stop"

$piDir = if ($env:PI_CODING_AGENT_DIR) { $env:PI_CODING_AGENT_DIR } else { Join-Path $HOME ".pi/agent" }
$mcpJson = Join-Path $piDir "mcp.json"

if (-not (Get-Command pi -ErrorAction SilentlyContinue)) {
  Write-Output "[pi] ERROR: pi not found in PATH. Install Pi first (https://pi.dev)."
  exit 1
}
New-Item -ItemType Directory -Force -Path $piDir | Out-Null
Write-Output "[pi] agent dir: $piDir"

if (Get-Command npx -ErrorAction SilentlyContinue) {
  npx -y skills add chimeranext/better-toolkits --all -g
  if ($LASTEXITCODE -ne 0) { Write-Output "[pi] WARN: skills install failed. Run: npx skills add chimeranext/better-toolkits --all -g" }
}

$mcpDest = Join-Path $HOME ".local/share/better-toolkits/mcp"
if (Test-Path $mcpJson) {
  $doc = Get-Content $mcpJson -Raw | ConvertFrom-Json
} else {
  $doc = [pscustomobject]@{ '$schema' = "https://pi.dev/schemas/mcp.schema.json" }
}
if (-not $doc.mcpServers) {
  $doc | Add-Member -NotePropertyName mcpServers -NotePropertyValue ([pscustomobject]@{}) -Force
}
$servers = @{
  "notion-multi-workspace"  = @{ command = "node"; args = @("$mcpDest/notion-chimeranext/server.js");        env = @{ NOTION_API_KEY = "`${NOTION_API_KEY}" } }
  "linear-multi-workspace"  = @{ command = "node"; args = @("$mcpDest/linear-chimeranext/server.js");        env = @{ LINEAR_API_KEY = "`${LINEAR_API_KEY}" } }
  "slack-multi-workspace"   = @{ command = "node"; args = @("$mcpDest/slack-multi-workspace/server.js");         env = @{ SLACK_BOT_TOKEN = "`${SLACK_BOT_TOKEN}" } }
  "posthog-multi-workspace" = @{ command = "node"; args = @("$mcpDest/posthog-chimeranext/server.js");       env = @{ POSTHOG_HOST = "`${POSTHOG_HOST}"; POSTHOG_PERSONAL_API_KEY = "`${POSTHOG_PERSONAL_API_KEY}"; POSTHOG_PROJECT_ID = "`${POSTHOG_PROJECT_ID}" } }
  "ads-multi-workspace"     = @{ command = "npx";  args = @("-y", "tsx", "$mcpDest/social-media-ads-mcp/src/server.ts"); env = @{} }
  "stitch-multi-workspace"  = @{ command = "node"; args = @("$mcpDest/stitch-chimeranext/server.js");        env = @{ STITCH_GCP_PROJECT = "`${STITCH_GCP_PROJECT}"; STITCH_PROJECT_ID = "`${STITCH_PROJECT_ID}" } }
  "google-multi-workspace"  = @{ command = "node"; args = @("$mcpDest/google-workspace-apps/server.js");      env = @{} }
}
foreach ($name in $servers.Keys) {
  if (-not ($doc.mcpServers.PSObject.Properties.Name -contains $name)) {
    $entry = [pscustomobject]@{ command = $servers[$name].command; args = @($servers[$name].args); env = [pscustomobject]$servers[$name].env }
    $doc.mcpServers | Add-Member -NotePropertyName $name -NotePropertyValue $entry -Force
  }
}
$doc | ConvertTo-Json -Depth 10 | Set-Content -Path $mcpJson -Encoding UTF8
Write-Output "[pi] 7 MCP servers registered in $mcpJson"
Write-Output "[pi] done. Run 'pi mcp list' to verify the servers."
