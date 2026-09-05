$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$nodePath = (Get-Command node -ErrorAction SilentlyContinue).Source
if (!$nodePath -or [int]((& $nodePath -p 'process.versions.node.split(".")[0]')) -lt 24) {
  $nodePath = Join-Path $env:USERPROFILE '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe'
}
if (!(Test-Path -LiteralPath $nodePath)) { throw 'Instala Node 24 y vuelve a ejecutar este archivo.' }
if (!(Test-Path 'node_modules/vinext/dist/cli.js')) { throw 'Primero instala las dependencias con npm ci usando Node 24.' }
& $nodePath node_modules/wrangler/bin/wrangler.js d1 migrations apply myfive-local-db --local --config wrangler.jsonc
if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar la base local.' }
& $nodePath node_modules/vinext/dist/cli.js dev
