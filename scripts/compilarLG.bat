@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0.."

echo ============================================
echo   AQUANET TV - GERAR .IPK (LG SMART TV)
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
    echo        Instale o Node.js LTS em https://nodejs.org e rode novamente.
    goto :erro
)

if not exist "node_modules" (
    echo [1/3] Instalando dependencias do projeto...
    call npm install
    if errorlevel 1 goto :erro
) else (
    echo [1/3] Dependencias ja instaladas.
)

echo [2/3] Gerando bundle web e o index.html do app LG...
call npm run bundle:web
if errorlevel 1 goto :erro

set "APP=dist\build-lg\app"
if exist "!APP!" rmdir /s /q "!APP!"
mkdir "!APP!"
if not exist "!APP!" (
    echo [ERRO] Nao foi possivel criar !APP!.
    goto :erro
)

node scripts\export-html.js "!APP!\index.html"
if errorlevel 1 goto :erro

copy /y "platforms\webos\appinfo.json" "!APP!\appinfo.json" >nul
if errorlevel 1 (
    echo [ERRO] Nao foi possivel copiar platforms\webos\appinfo.json.
    goto :erro
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "scripts\lg-icons.ps1" -Source "assets\icon.png" -OutDir "!APP!" >nul 2>&1
if not exist "!APP!\icon.png" copy /y "assets\icon.png" "!APP!\icon.png" >nul
if not exist "!APP!\largeIcon.png" copy /y "assets\icon.png" "!APP!\largeIcon.png" >nul

echo [3/3] Empacotando o .ipk (formato webOS)...
node scripts\pack-ipk.js "!APP!" "dist\LG"
if errorlevel 1 (
    echo [ERRO] Falha ao gerar o .ipk.
    goto :erro
)

set "IPK="
for %%F in ("dist\LG\*.ipk") do set "IPK=%%~fF"
if not defined IPK (
    echo [ERRO] Nenhum .ipk foi gerado em dist\LG.
    goto :erro
)
if not exist "!IPK!" (
    echo [ERRO] Nenhum .ipk foi gerado em dist\LG.
    goto :erro
)

echo.
echo ============================================
echo   PRONTO: !IPK!
echo ============================================
echo.
echo Para instalar na TV com o modo desenvolvedor ativo:
echo   ares-setup-device
echo   ares-install -d ^<dispositivo^> "!IPK!"
echo ^(ares-setup-device e ares-install vem do webOS TV CLI da LG^)
goto :fim

:erro
set "CODIGO_ERRO=1"
echo.
echo ============================================
echo   FALHA NA COMPILACAO DO IPK
echo ============================================

:fim
echo.
pause
if defined CODIGO_ERRO exit /b 1
exit /b 0
