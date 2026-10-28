$ErrorActionPreference = 'Stop'
$chessRoot = Split-Path -Parent $PSScriptRoot
$chessPython = Join-Path $chessRoot 'backend\.venv\Scripts\python.exe'
Push-Location (Join-Path $chessRoot 'backend')
try {
    & $chessPython -m ruff check .
    if ($LASTEXITCODE -ne 0) { throw 'Backend lint failed.' }
    & $chessPython -m ruff format --check .
    if ($LASTEXITCODE -ne 0) { throw 'Backend formatting failed.' }
    & $chessPython manage.py test --noinput
    if ($LASTEXITCODE -ne 0) { throw 'Backend tests failed.' }
    & $chessPython (Join-Path $chessRoot 'scripts\check_production.py')
    if ($LASTEXITCODE -ne 0) { throw 'Production settings check failed.' }
} finally { Pop-Location }
Push-Location (Join-Path $chessRoot 'frontend')
try {
    & npm.cmd audit --audit-level=high
    if ($LASTEXITCODE -ne 0) { throw 'Frontend dependency audit failed.' }
    & npm.cmd test
    if ($LASTEXITCODE -ne 0) { throw 'Frontend tests failed.' }
    & npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
} finally { Pop-Location }
Write-Output 'All local verification gates passed.'
