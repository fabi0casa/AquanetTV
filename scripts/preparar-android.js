// Prepara a pasta `android/` para compilar o APK.
//
// O `expo prebuild` copia o template do Expo com `fs.cpSync`, que neste
// computador falha com "EIO, Access is denied" (caminho com acento e espaço).
// Então extraímos a pasta android do template nós mesmos (extrair-tgz.js) e
// deixamos o prebuild reaproveitá-la, aplicando os config plugins normais.
//
// Uso: node scripts/preparar-android.js [--forcar]

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { extrairTgz } = require('./extrair-tgz');

const raiz = path.join(__dirname, '..');
const pastaAndroid = path.join(raiz, 'android');
const template = path.join(raiz, 'node_modules', 'expo', 'template.tgz');
const forcar = process.argv.includes('--forcar');

function copiarTemplateAndroid() {
    if (!fs.existsSync(template)) {
        console.error('[android] node_modules/expo/template.tgz nao encontrado. Rode "npm install" antes.');
        process.exit(1);
    }
    if (forcar) fs.rmSync(pastaAndroid, { recursive: true, force: true });
    fs.mkdirSync(pastaAndroid, { recursive: true });
    extrairTgz(template, pastaAndroid, 'package/android/');
}

const projetoExiste = fs.existsSync(path.join(pastaAndroid, 'gradlew.bat')) || fs.existsSync(path.join(pastaAndroid, 'gradlew'));

if (forcar || !projetoExiste) {
    console.log('[android] Extraindo o template do Expo para ./android...');
    copiarTemplateAndroid();
}

console.log('[android] Rodando expo prebuild (config plugins)...');
execSync('npx expo prebuild --platform android --no-install', { cwd: raiz, stdio: 'inherit' });
console.log('[android] Projeto Android pronto em ./android');
