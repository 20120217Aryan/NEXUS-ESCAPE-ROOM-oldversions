param([string]$Python = '')
$ErrorActionPreference = 'Stop'
$nexusWorkspace = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$nexusEnvironment = Join-Path $nexusWorkspace 'work/voice-env'
if (-not $Python) {
    $nexusBundledPython = 'C:/Users/Aryan/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe'
    if (Test-Path -LiteralPath $nexusBundledPython) { $Python = $nexusBundledPython }
    else { $Python = (Get-Command python -ErrorAction Stop).Source }
}
if (-not (Test-Path -LiteralPath (Join-Path $nexusEnvironment 'Scripts/python.exe'))) {
    & $Python -m venv $nexusEnvironment
    if ($LASTEXITCODE) { throw 'Could not create the Python environment. Use Python 3.12.' }
}
$nexusEnvironmentPython = Join-Path $nexusEnvironment 'Scripts/python.exe'
& $nexusEnvironmentPython -m pip install -r (Join-Path $PSScriptRoot 'requirements.txt')
if ($LASTEXITCODE) { throw 'Package installation failed.' }
& $nexusEnvironmentPython (Join-Path $PSScriptRoot 'backend/download_models.py')
if ($LASTEXITCODE) { throw 'Model download failed.' }
Write-Host 'Setup complete. Start Ollama with qwen2.5-coder:7b available, then run start-nexus.cmd.'
