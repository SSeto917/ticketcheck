$port = 8786
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$python = "C:\Users\USER\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
Start-Process "http://localhost:$port/"
Set-Location $root
& $python -m http.server $port
