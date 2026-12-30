$ErrorActionPreference = 'Stop'
$taskRepoRoot = Split-Path -Parent $PSScriptRoot
$taskPython = Join-Path $taskRepoRoot '.venv/Scripts/python.exe'
if (-not (Test-Path -LiteralPath $taskPython)) {
    throw 'Créer le venv et installer backend/requirements.txt comme indiqué dans README.md.'
}
& $taskPython (Join-Path $PSScriptRoot 'init-local.py')
if ($LASTEXITCODE -ne 0) { throw 'Configuration locale impossible.' }

$taskPgCtl = 'C:/Program Files/PostgreSQL/18/bin/pg_ctl.exe'
$taskPgData = Join-Path $taskRepoRoot '.local/postgres/data'
if ((Test-Path -LiteralPath $taskPgCtl) -and (Test-Path -LiteralPath (Join-Path $taskPgData 'PG_VERSION'))) {
    & $taskPgCtl -D $taskPgData status *> $null
    if ($LASTEXITCODE -ne 0) {
        & $taskPgCtl -D $taskPgData -l (Join-Path $taskRepoRoot '.local/postgres/server.log') -o '-p 55432 -h 127.0.0.1' start
        if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL local n’a pas démarré.' }
    }
}
& $taskPython (Join-Path $PSScriptRoot 'setup-db.py')
if ($LASTEXITCODE -ne 0) { throw 'Préparation de la base impossible.' }
Push-Location (Join-Path $taskRepoRoot 'backend')
try { & $taskPython -m uvicorn app.main:app --host 0.0.0.0 --port 8000 }
finally { Pop-Location }
