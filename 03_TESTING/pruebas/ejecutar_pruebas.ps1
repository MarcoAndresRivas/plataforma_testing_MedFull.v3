# Ejecuta la suite de Playwright de MedFull.v2 de principio a fin.
# Uso (PowerShell, en esta carpeta):
#   powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1
# Opcional: -Iteracion IT-05  (guarda las evidencias EV-IT05-… en 03_TESTING\evidencias)
param([string]$Iteracion = "")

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
Write-Host "== Ejecutando las pruebas ==" -ForegroundColor Cyan
$ErrorActionPreference = "Continue"
npx playwright test
Write-Host ""
Write-Host "Resultados: resultados\resultados.json   ·   Reporte: npm run reporte" -ForegroundColor Cyan
