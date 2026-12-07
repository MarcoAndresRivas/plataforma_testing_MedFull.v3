# Ejecuta la suite de Playwright de MedFull.v2 de principio a fin.
# Uso (PowerShell, en esta carpeta):
#   powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1
# Opcional: -Iteracion IT-05  (guarda las evidencias EV-IT05-… en 03_TESTING\evidencias)
# Opcional (desde IT-13):
#   -Escrituras        agrega el proyecto «escrituras»: crea, edita y borra datos «PRUEBA QA IT-xx» en los backends
#                      de prueba (nunca en producción). Usarlo solo en la corrida de cierre de la iteración.
#   -Solo "HAL-052|HAL-018"   corre solo las pruebas cuyo título coincide (corrida corta para validar pruebas nuevas).
param([string]$Iteracion = "", [switch]$Escrituras, [string]$Solo = "")

Set-Location -Path $PSScriptRoot
$ErrorActionPreference = "Stop"

if (-not (Test-Path "node_modules\@playwright\test")) {
    Write-Host "== Instalando dependencias (solo la primera vez) ==" -ForegroundColor Cyan
    npm install
    npx playwright install chromium
}

function SesionVigente($perfil) {
    $archivo = ".auth\$perfil.json"
    if (-not (Test-Path $archivo)) { return $false }
    return ((Get-Date) - (Get-Item $archivo).LastWriteTime).TotalHours -lt 23
}

foreach ($perfil in @("doctor", "facilitador")) {
    if (-not (SesionVigente $perfil)) {
        Write-Host "== Ingresa con la cuenta de prueba del perfil '$perfil' en el navegador que se abre ==" -ForegroundColor Yellow
        node login.mjs $perfil
    } else {
        Write-Host "== Sesión de '$perfil' vigente; no hace falta ingresar ==" -ForegroundColor Green
    }
}

if ($Iteracion) { $env:ITERACION = $Iteracion } else { Remove-Item Env:ITERACION -ErrorAction SilentlyContinue }
if ($Escrituras) {
    $env:QA_ESCRITURAS = "1"
    # En una corrida corta (-Solo) se agrega al registro de escrituras; en una completa se empieza de cero.
    if (-not $Solo) { Remove-Item "resultados\escrituras.jsonl" -ErrorAction SilentlyContinue }
    Write-Host "== Con escrituras de prueba (PRUEBA QA $Iteracion), borradas al terminar; producción bloqueada ==" -ForegroundColor Yellow
} else { Remove-Item Env:QA_ESCRITURAS -ErrorAction SilentlyContinue }
Write-Host "== Ejecutando las pruebas ==" -ForegroundColor Cyan
$ErrorActionPreference = "Continue"
if ($Solo) { npx playwright test -g $Solo } else { npx playwright test }
Write-Host ""
Write-Host "Resultados: resultados\resultados.json   ·   Reporte: npm run reporte" -ForegroundColor Cyan
