@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0.."

echo ============================================
echo   AQUANET TV - GERAR APP NATIVO (WINDOWS)
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
    echo        Instale o Node.js LTS em https://nodejs.org e rode novamente.
    goto :erro
)

if not exist "node_modules" (
    echo [1/4] Instalando dependencias do projeto...
    call npm install
    if errorlevel 1 goto :erro
) else (
    echo [1/4] Dependencias ja instaladas.
)

echo [2/4] Gerando bundle web e o index.html do app Windows...
call npm run bundle:web
if errorlevel 1 goto :erro

if not exist "platforms\windows\app" mkdir "platforms\windows\app"
node scripts\export-html.js "platforms\windows\app\index.html"
if errorlevel 1 goto :erro

rem Icone usado na janela e no executavel.
copy /y "assets\icon.ico" "platforms\windows\app\icon.ico" >nul

echo [3/4] Preparando o Electron ^(Chromium^)...
pushd platforms\windows
if not exist "node_modules\electron\package.json" (
    call npm install --no-audit --no-fund
    set "NPM_EXIT=!errorlevel!"
) else (
    echo        Electron ja instalado.
    set "NPM_EXIT=0"
)
if not exist "node_modules\electron\dist\electron.exe" (
    echo        Baixando o Chromium do Electron...
    call node node_modules\electron\install.js
    set "ELEC_EXIT=!errorlevel!"
    if not "!ELEC_EXIT!"=="0" set "NPM_EXIT=1"
)
popd
if not "!NPM_EXIT!"=="0" (
    echo [ERRO] Falha ao instalar o Electron. Verifique a conexao com a internet.
    goto :erro
)

echo [4/4] Empacotando o executavel...
call npx --yes @electron/packager@20 platforms\windows AquanetTV --platform=win32 --arch=x64 --out=dist --overwrite --app-version=1.0.0 --icon="%CD%\assets\icon.ico"
if errorlevel 1 (
    echo [ERRO] O empacotamento com @electron/packager falhou.
    goto :erro
)

if not exist "dist\AquanetTV-win32-x64\AquanetTV.exe" (
    echo [ERRO] O executavel nao foi encontrado em dist\AquanetTV-win32-x64.
    goto :erro
)

echo.
echo ============================================
echo   PRONTO: dist\AquanetTV-win32-x64\AquanetTV.exe
echo ============================================
echo.
echo Rode o AquanetTV.exe. Ele usa o Chromium embutido e acessa o provedor
echo IPTV sem as restricoes de CORS do navegador. F11 alterna tela cheia.
goto :fim

:erro
set "CODIGO_ERRO=1"
echo.
echo ============================================
echo   FALHA NA COMPILACAO PARA WINDOWS
echo ============================================

:fim
echo.
pause
if defined CODIGO_ERRO exit /b 1
exit /b 0
