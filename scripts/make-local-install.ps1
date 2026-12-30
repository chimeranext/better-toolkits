# MfS Windows twin — delegates to bash script (Git Bash required for Part R / most phases).
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
bash "./scripts/make-local-install.sh" @args
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
