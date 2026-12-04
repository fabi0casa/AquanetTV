@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0.."

echo ============================================
echo   AQUANET TV - GERAR APP NATIVO (LINUX)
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

echo [2/4] Gerando bundle web e o index.html do app Linux...
call npm run bundle:web
if errorlevel 1 goto :erro

if not exist "platforms\windows\app" mkdir "platforms\windows\app"
node scripts\export-html.js "platforms\windows\app\index.html"
if errorlevel 1 goto :erro

rem Icone da janela no Linux (PNG). O .ico continua sendo usado no Windows.
copy /y "assets\icon.png" "platforms\windows\app\icon.png" >nul

echo [3/4] Baixando o Electron do Linux e empacotando...
call npx --yes @electron/packager@20 platforms\windows AquanetTV --platform=linux --arch=x64 --out=dist --overwrite --app-version=1.0.0
if errorlevel 1 (
    echo [ERRO] O empacotamento com @electron/packager falhou.
    goto :erro
)

if not exist "dist\AquanetTV-linux-x64\AquanetTV" (
    echo [ERRO] O executavel nao foi encontrado em dist\AquanetTV-linux-x64.
    goto :erro
)

echo [4/4] Gerando o arquivo .tar.gz para levar ao Linux...
if exist "dist\AquanetTV-linux-x64.tar.gz" del /q "dist\AquanetTV-linux-x64.tar.gz"
tar -czf "dist\AquanetTV-linux-x64.tar.gz" -C dist AquanetTV-linux-x64
if errorlevel 1 (
    echo [AVISO] Nao foi possivel gerar o .tar.gz. A pasta dist\AquanetTV-linux-x64 esta pronta.
)

echo.
echo ============================================
echo   PRONTO: dist\AquanetTV-linux-x64
echo   Pacote: dist\AquanetTV-linux-x64.tar.gz
echo ============================================
echo.
echo No Linux, apos copiar o arquivo:
echo   tar -xzf AquanetTV-linux-x64.tar.gz
echo   chmod +x AquanetTV-linux-x64/AquanetTV
echo   ./AquanetTV-linux-x64/AquanetTV
echo.
echo O app usa o Chromium embutido e acessa o provedor IPTV sem as
echo restricoes de CORS do navegador. F11 alterna tela cheia.
goto :fim

:erro
set "CODIGO_ERRO=1"
echo.
echo ============================================
echo   FALHA NA COMPILACAO PARA LINUX
echo ============================================

:fim
echo.
pause
if defined CODIGO_ERRO exit /b 1
exit /b 0
