$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$nexusPython=Join-Path $PSScriptRoot 'runtime/python/python.exe'
if (!(Test-Path $nexusPython)) { throw 'Use the Full Offline archive for this launcher.' }
$env:HF_HUB_OFFLINE='1'; $env:TRANSFORMERS_OFFLINE='1'
$env:NEXUS_MODEL='qwen2.5-coder:7b'
$env:NEXUS_MODEL_DIR=Join-Path $PSScriptRoot 'work/voice-models'
$env:NEXUS_RUNTIME_DIR=Join-Path $PSScriptRoot 'work/nexus-live-runtime'
$env:OLLAMA_MODELS=Join-Path $PSScriptRoot 'runtime/ollama-models'
$env:OLLAMA_NO_CLOUD='1'; $env:OLLAMA_NOPRUNE='1'
$env:PYTHONPATH=Join-Path $PSScriptRoot 'work/voice-env/Lib/site-packages'
foreach ($nexusEnvName in @('voice-env','whisperspeech-env')) {
 $nexusCfg=Join-Path $PSScriptRoot ('work/'+$nexusEnvName+'/pyvenv.cfg')
 $nexusPythonHome=Split-Path $nexusPython
 @("home = $nexusPythonHome",'include-system-site-packages = false','version = 3.12.14',"executable = $nexusPython") | Set-Content -LiteralPath $nexusCfg
}
try { Invoke-RestMethod 'http://127.0.0.1:4180/api/health' -TimeoutSec 2 | Out-Null; Start-Process 'http://127.0.0.1:4180/'; Write-Host 'An existing server is running. Stop it first to test this restored copy.'; exit } catch {}
try { Invoke-RestMethod 'http://127.0.0.1:11434/api/tags' -TimeoutSec 2 | Out-Null } catch {
 Start-Process -FilePath (Join-Path $PSScriptRoot 'runtime/ollama/ollama.exe') -ArgumentList 'serve' -WindowStyle Hidden
}
Write-Host 'Open http://127.0.0.1:4180/ in your browser. Keep this window open; Ctrl+C stops NEXUS.'
& $nexusPython -m uvicorn backend.app:app --host 127.0.0.1 --port 4180 --no-access-log --app-dir (Join-Path $PSScriptRoot 'outputs/nexus-live')
