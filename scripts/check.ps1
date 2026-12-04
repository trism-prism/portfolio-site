#requires -Version 7
# Deterministic "done" gate: upstream's CI gates, in upstream's order (docs/redesign/GATES.md).
# fast: formatting, lint, types; quick: + data validation and the test suite;
# full: + the dependency audit (needs the registry) and the production build, which is the CI run.
# The step names match .github/workflows/ci.yml; gates-parity.test.ts fails if the two lists drift.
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
    Step 'formatting' @('fast', 'quick', 'full') { pnpm format:check }
    Step 'lint' @('fast', 'quick', 'full') { pnpm lint }
    Step 'typecheck' @('fast', 'quick', 'full') { pnpm type-check }
    Step 'data validation' @('quick', 'full') { pnpm validate:data }
    Step 'unit tests' @('quick', 'full') { pnpm test }
    Step 'dependency audit' @('full') { pnpm exec node scripts/audit-dependencies.js }
    Step 'production build' @('full') { pnpm build }
} finally { Pop-Location }
if ($failed.Count) { Write-Host "check ($Tier): FAILED -> $($failed -join ', ')" -ForegroundColor Red; exit 1 }
Write-Host "check ($Tier): OK" -ForegroundColor Green
