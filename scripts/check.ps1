#requires -Version 7
# Deterministic "done" gate. fast: types+lint; quick: + unit tests and data validation; full: + production build.
param([ValidateSet('fast', 'quick', 'full')][string]$Tier = 'quick')
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
$failed = @()
function Step([string]$Name, [string[]]$Tiers, [scriptblock]$Run) {
    if ($Tiers -notcontains $script:Tier) { return }
    Write-Host "-> $Name" -ForegroundColor Cyan
    try { & $Run; if ($LASTEXITCODE) { throw "exit $LASTEXITCODE" } } catch { Write-Host "   FAILED: $Name ($_)" -ForegroundColor Red; $script:failed += $Name }
}
try {
    Step 'typecheck' @('fast', 'quick', 'full') { pnpm type-check }
    Step 'lint' @('fast', 'quick', 'full') { pnpm lint }
    Step 'unit tests' @('quick', 'full') { pnpm test }
    Step 'data validation' @('quick', 'full') { pnpm validate:data }
    Step 'production build' @('full') { pnpm build }
} finally { Pop-Location }
if ($failed.Count) { Write-Host "check ($Tier): FAILED -> $($failed -join ', ')" -ForegroundColor Red; exit 1 }
Write-Host "check ($Tier): OK" -ForegroundColor Green
