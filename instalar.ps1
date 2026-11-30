# Instalador del sistema de vídeos (Windows 10/11).
# Lo ejecuta tu asistente (Claude Code o Codex) la primera vez. También puedes hacerlo tú:
#   clic derecho en este archivo > «Ejecutar con PowerShell».
# Instala solo programas gratuitos y de código abierto, con winget (el instalador de Windows):
#   Node.js, ffmpeg y eSpeak NG. Después instala el motor y baja la voz gratis (unos 400 MB, una sola vez).
# 'Continue': en Windows PowerShell 5.1 los avisos que npm escribe por stderr cortarían el script con 'Stop'.
# Los fallos de verdad se comprueban con $LASTEXITCODE y se paran con throw.
$ErrorActionPreference = 'Continue'
$Raiz = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Raiz

function Paso($texto) { Write-Host "`n== $texto" -ForegroundColor Cyan }
function Refresca-Path {
  # Añade lo recién instalado sin quitar lo que ya tenía esta ventana y SIN repetir carpetas: si el PATH
  # pasa de 8191 letras, cmd.exe deja de ver «node» y falla npm ci (pasó en la prueba del 30-11-2026).
  $todas = @($env:Path, [Environment]::GetEnvironmentVariable('Path', 'Machine'), [Environment]::GetEnvironmentVariable('Path', 'User'), "$env:LOCALAPPDATA\Microsoft\WinGet\Links") -join ';'
  $vistas = @{}
  $lista = New-Object System.Collections.Generic.List[string]
  foreach ($c in $todas.Split(';')) {
    $c = [Environment]::ExpandEnvironmentVariables($c.Trim()).TrimEnd('\')
    if ($c -and -not $vistas.ContainsKey($c.ToLower())) { $vistas[$c.ToLower()] = $true; $lista.Add($c) }
  }
  $env:Path = $lista -join ';'
}
function Tiene($cmd) { [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function Instala($id, $nombre) {
  if (-not (Tiene 'winget')) { throw "No encuentro winget. Instala «Instalador de aplicación» desde Microsoft Store y vuelve a ejecutar esto." }
  Write-Host "Instalando $nombre..."
  winget install --id $id -e --accept-source-agreements --accept-package-agreements --silent
  if ($LASTEXITCODE -ne 0) { Write-Host "winget avisó de algo al instalar $nombre (código $LASTEXITCODE). Si ya estaba instalado, no pasa nada." -ForegroundColor Yellow }
  Refresca-Path
}

Paso 'Node.js'
Refresca-Path
$nodeOk = $false
if (Tiene 'node') { $v = (node -v) -replace 'v', ''; $p = $v.Split('.'); $nodeOk = ([int]$p[0] -gt 20) -or ([int]$p[0] -eq 20 -and [int]$p[1] -ge 11) }
if (-not $nodeOk) { Instala 'OpenJS.NodeJS.LTS' 'Node.js' }
if (-not (Tiene 'node') -and (Test-Path "$env:ProgramFiles\nodejs\node.exe")) { $env:Path = "$env:ProgramFiles\nodejs;" + $env:Path }
if (-not (Tiene 'node')) { throw 'Node.js no ha quedado instalado. Cierra esta ventana, ábrela de nuevo y repite.' }
Write-Host "Node $(node -v)"

Paso 'ffmpeg'
if (-not (Tiene 'ffmpeg')) { Instala 'Gyan.FFmpeg' 'ffmpeg' }

Paso 'eSpeak NG (para la voz en español)'
$espeak = @("$env:ProgramFiles\eSpeak NG\espeak-ng.exe", "${env:ProgramFiles(x86)}\eSpeak NG\espeak-ng.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $espeak -and -not (Tiene 'espeak-ng')) { Instala 'eSpeak-NG.eSpeak-NG' 'eSpeak NG' }
$espeak = @("$env:ProgramFiles\eSpeak NG\espeak-ng.exe", "${env:ProgramFiles(x86)}\eSpeak NG\espeak-ng.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$local = Join-Path $Raiz 'herramientas\bin\espeak'
$yaLocal = Get-ChildItem $local -Recurse -Filter 'espeak-ng.exe' -ErrorAction SilentlyContinue
if (-not $espeak -and -not (Tiene 'espeak-ng') -and -not $yaLocal) {
  # Si no se aceptó la ventana de permiso de Windows (o no hay permiso de administrador), se descomprime
  # el instalador oficial dentro de esta carpeta, sin instalar nada en Windows. Las herramientas lo buscan ahí.
  Write-Host 'No se ha podido instalar con permiso de Windows. Lo dejo dentro de esta carpeta, sin instalar nada...'
  $msi = Join-Path $env:TEMP 'espeak-ng-1.52.0.msi'
  # TLS 1.2 por si este Windows aún no lo usa por defecto; hasta 3 intentos por si la conexión falla.
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  for ($i = 1; $i -le 3 -and -not (Test-Path $msi); $i++) {
    try { Invoke-WebRequest -UseBasicParsing 'https://github.com/espeak-ng/espeak-ng/releases/download/1.52.0/espeak-ng.msi' -OutFile $msi }
    catch { Write-Host "Intento $i de bajar eSpeak NG: $($_.Exception.Message)" -ForegroundColor Yellow; Start-Sleep -Seconds 5 }
  }
  if (-not (Test-Path $msi)) { throw 'No he podido bajar eSpeak NG: revisa la conexión a internet y vuelve a ejecutar el instalador.' }
  # Huella oficial (la que publica winget para eSpeak NG 1.52.0): si no coincide, no se usa.
  if ((Get-FileHash $msi -Algorithm SHA256).Hash -ne '7F673C709EA5DD579D3B5EBB98688CC575328A6AB7438D2BC405B88CEDAEAFB9') { Remove-Item $msi; throw 'El archivo de eSpeak NG no es el oficial. No lo uso.' }
  New-Item -ItemType Directory -Force $local | Out-Null
  $p = Start-Process msiexec.exe -ArgumentList @('/a', "`"$msi`"", '/qn', "TARGETDIR=`"$local`"") -Wait -PassThru
  Remove-Item $msi -ErrorAction SilentlyContinue
  Get-ChildItem $local -Filter '*.msi' -ErrorAction SilentlyContinue | Remove-Item
  if ($p.ExitCode -ne 0) { Write-Host "No se pudo descomprimir eSpeak NG (código $($p.ExitCode))." -ForegroundColor Yellow }
}

Paso 'Motor de vídeo'
Push-Location (Join-Path $Raiz 'motor\explainroo')
npm ci --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { Pop-Location; throw 'Falló la instalación del motor (npm ci).' }
Pop-Location

Paso 'Voz gratis y transcriptor (se bajan una vez)'
node (Join-Path $Raiz 'herramientas\roo.mjs') doctor --fetch
if ($LASTEXITCODE -ne 0) { Write-Host 'El motor avisa de algo arriba. Sigue leyendo la comprobación.' -ForegroundColor Yellow }

Paso 'Comprobación final'
node (Join-Path $Raiz 'herramientas\comprobar.mjs')
exit $LASTEXITCODE
