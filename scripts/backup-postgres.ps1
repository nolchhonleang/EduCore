# EduCore PostgreSQL logical backup (development)
# Requires: running container named educore-postgres

param(
    [string]$Container = "educore-postgres",
    [string]$DbUser = "educore",
    [string]$DbName = "educore",
    [string]$OutDir = (Join-Path $PSScriptRoot "..\backups")
)

$ErrorActionPreference = "Stop"

if (-not (docker ps --format "{{.Names}}" | Select-String -SimpleMatch $Container)) {
    Write-Error "Container '$Container' is not running."
}

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$remote = "/tmp/educore-$stamp.dump"
$local = Join-Path $OutDir "educore-$stamp.dump"

Write-Host "Creating logical dump inside $Container..."
docker exec $Container pg_dump -U $DbUser -d $DbName -Fc -f $remote
if ($LASTEXITCODE -ne 0) { throw "pg_dump failed" }

Write-Host "Copying dump to $local"
docker cp "${Container}:${remote}" $local
docker exec $Container rm -f $remote | Out-Null

$size = (Get-Item $local).Length
if ($size -le 0) { throw "Backup file is empty: $local" }

Write-Host "OK: backup written ($size bytes) -> $local"
Write-Host "Restore guidance: docs/governance/BACKUP_AND_RECOVERY.md"
