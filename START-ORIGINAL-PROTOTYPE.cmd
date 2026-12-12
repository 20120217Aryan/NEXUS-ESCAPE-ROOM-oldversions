@echo off
cd /d "%~dp0"
start "" http://127.0.0.1:4181/
"runtime\python\python.exe" -m http.server 4181 --bind 127.0.0.1 --directory outputs\nexus-os\dist
pause
