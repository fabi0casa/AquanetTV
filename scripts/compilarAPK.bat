@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0.."

echo ============================================
echo   AQUANET TV - GERAR APK (ANDROID / TV BOX)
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

echo [2/4] Gerando bundle web (bundledHtml.js)...
call npm run bundle:web
if errorlevel 1 goto :erro

if not exist "android\gradlew.bat" (
    echo [3/4] Gerando o projeto Android com expo prebuild...
    call npx expo prebuild --platform android --no-install
    if errorlevel 1 goto :erro
) else (
    echo [3/4] Projeto Android ja existe.
)

set "SDK=%ANDROID_HOME%"
if "%SDK%"=="" set "SDK=%ANDROID_SDK_ROOT%"
if "%SDK%"=="" if exist "%LOCALAPPDATA%\Android\Sdk" set "SDK=%LOCALAPPDATA%\Android\Sdk"
if "%SDK%"=="" (
    echo [AVISO] Android SDK nao localizado em ANDROID_HOME nem em %LOCALAPPDATA%\Android\Sdk.
    echo         O Gradle pode falhar. Instale o Android Studio ou configure android\local.properties.
)

echo [4/4] Compilando o APK ^(assembleRelease^)...
pushd android
call gradlew.bat assembleRelease
set "GRADLE_EXIT=!errorlevel!"
popd
if not "!GRADLE_EXIT!"=="0" (
    echo [ERRO] A compilacao Gradle falhou com codigo !GRADLE_EXIT!.
    goto :erro
)

set "APK=android\app\build\outputs\apk\release\app-release.apk"
if not exist "!APK!" set "APK=android\app\build\outputs\apk\release\app-release-unsigned.apk"
if not exist "!APK!" set "APK=android\app\build\outputs\apk\debug\app-debug.apk"
if not exist "!APK!" (
    echo [ERRO] A compilacao terminou, mas nenhum APK foi encontrado em android\app\build\outputs\apk.
    goto :erro
)

if not exist "dist\apk" mkdir "dist\apk"
copy /y "!APK!" "dist\apk\AquanetTV.apk" >nul
if errorlevel 1 (
    echo [ERRO] Nao foi possivel copiar o APK para dist\apk.
    goto :erro
)

echo.
echo ============================================
echo   PRONTO: dist\apk\AquanetTV.apk
echo ============================================
goto :fim

:erro
set "CODIGO_ERRO=1"
echo.
echo ============================================
echo   FALHA NA COMPILACAO DO APK
echo ============================================

:fim
echo.
pause
if defined CODIGO_ERRO exit /b 1
exit /b 0
