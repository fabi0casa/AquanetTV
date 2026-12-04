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

set "SDK=%ANDROID_HOME%"
if "%SDK%"=="" set "SDK=%ANDROID_SDK_ROOT%"
if "%SDK%"=="" if exist "%LOCALAPPDATA%\Android\Sdk" set "SDK=%LOCALAPPDATA%\Android\Sdk"
if "%SDK%"=="" if exist ".android-sdk\platforms" set "SDK=%CD%\.android-sdk"

if /i "%~1"=="eas" goto :eas
if "%SDK%"=="" goto :eas

echo [3/4] Preparando o projeto Android (prebuild + pacote do app)...
node scripts\preparar-android.js
if errorlevel 1 goto :erro

if not exist "android\local.properties" (
    set "SDK_ESC=!SDK:\=\\!"
    > "android\local.properties" echo sdk.dir=!SDK_ESC!
)

echo [4/4] Compilando o APK ^(assembleRelease^)...
pushd android
call gradlew.bat assembleRelease
set "GRADLE_EXIT=!errorlevel!"
popd
if not "!GRADLE_EXIT!"=="0" (
    echo [ERRO] A compilacao Gradle falhou com codigo !GRADLE_EXIT!.
    echo         Se o problema for do Android SDK/Gradle, rode de novo com:
    echo             compilarAPK.bat eas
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

:eas
echo [3/4] Android SDK nao encontrado neste PC.
echo        Compilando na nuvem com o EAS ^(nao precisa instalar o SDK^).
echo        Na primeira vez o CLI do EAS e baixado; pode demorar um pouco.
echo.

call npx --yes eas-cli@latest whoami >nul 2>nul
if errorlevel 1 (
    echo        Faca login na sua conta Expo ^(gratuita, so na primeira vez^):
    call npx --yes eas-cli@latest login
    if errorlevel 1 goto :erro
)

findstr /c:"projectId" app.json >nul 2>nul
if errorlevel 1 (
    echo        Vinculando o projeto a sua conta Expo...
    call npx --yes eas-cli@latest init
    if errorlevel 1 goto :erro
)

echo [4/4] Enviando o build para o EAS...
call npx --yes eas-cli@latest build --platform android --profile preview
if errorlevel 1 (
    echo [ERRO] O EAS nao conseguiu enviar o build.
    echo        Confira se o login foi concluido e se a internet esta funcionando.
    goto :erro
)

echo.
echo ============================================
echo   BUILD ENVIADO PARA O EAS
echo ============================================
echo.
echo Abra o link mostrado acima ^(expo.dev^). Quando o build terminar, baixe
echo o APK ^(botao Install^) e instale no TV Box.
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
