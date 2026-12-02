<#
  run-daily.ps1 — run the social autopilot once, from Windows Task Scheduler.

  Credentials are NOT stored here. They live in a user-only file outside the repo:
      C:\Users\<you>\.techgeekstudio\social.env      (KEY=VALUE per line)

  Register the daily task (11:00 AM IST) with register-task.ps1, or run this
  script directly to post immediately.

  Every run appends to logs\daily-social-<date>.log next to this script.
#>

$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

# ── logging ────────────────────────────────────────────────────────────────
$logDir = Join-Path $here "logs"
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }
$log = Join-Path $logDir ("daily-social-" + (Get-Date -Format "yyyy-MM-dd") + ".log")
function Log($msg) {
    $line = "[{0}] {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $msg
    Write-Output $line
    # UTF8 so emoji and em-dashes in captions aren't mangled in the log.
    Add-Content -Path $log -Value $line -Encoding utf8
}

# Node writes UTF-8; tell PowerShell to read it as such.
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

Log "=== daily social run starting ==="

# ── load credentials ───────────────────────────────────────────────────────
$envFile = Join-Path $env:USERPROFILE ".techgeekstudio\social.env"
if (-not (Test-Path $envFile)) {
    Log "FATAL: credentials file not found at $envFile"
    exit 1
}
Get-Content $envFile | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith("#")) {
        $i = $line.IndexOf("=")
        if ($i -gt 0) {
            $k = $line.Substring(0, $i).Trim()
            $v = $line.Substring($i + 1).Trim()
            Set-Item -Path "Env:$k" -Value $v
        }
    }
}
if (-not $env:FB_TOKEN) { Log "FATAL: FB_TOKEN missing from $envFile"; exit 1 }
Log "credentials loaded (FB_TOKEN length $($env:FB_TOKEN.Length))"

# ── run ────────────────────────────────────────────────────────────────────
Push-Location $here
try {
    # `2>&1` folds stderr into the pipeline so warnings land in the log too.
    & node index.js 2>&1 | ForEach-Object { Log $_ }
    $code = $LASTEXITCODE
} finally {
    Pop-Location
}

if ($code -eq 0) { Log "=== run finished OK ===" } else { Log "=== run FAILED (exit $code) ===" }
exit $code
