# MfS Windows twin — delegates to bash script (Git Bash required for Part R / most phases).
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
if ($env:HARNESS) { $env:HARNESS = $env:HARNESS }
bash "./scripts/make-local-propose.sh"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
