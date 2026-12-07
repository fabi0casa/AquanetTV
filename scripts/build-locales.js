// Gera web/locales/locales.js a partir dos JSONs de idioma.
//
// Uso: node scripts/build-locales.js  (ou npm run build:locales)

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const localesDir = path.join(root, 'web', 'locales');
const outputPath = path.join(localesDir, 'locales.js');

const files = [
    { code: 'pt-BR', file: 'pt-br.json' },
    { code: 'en', file: 'en.json' },
    { code: 'es', file: 'es.json' },
    { code: 'fr', file: 'fr.json' },
    { code: 'de', file: 'de.json' }
];

const locales = {};

for (const entry of files) {
    const filePath = path.join(localesDir, entry.file);
    if (!fs.existsSync(filePath)) {
        console.error('[build-locales] Arquivo não encontrado:', entry.file);
        process.exit(1);
    }
    let parsed;
    try {
        parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch (err) {
        console.error('[build-locales] JSON inválido em', entry.file, '-', err.message);
        process.exit(1);
    }
    locales[entry.code] = parsed;
    console.log('[build-locales]', entry.file, Object.keys(parsed).length, 'chaves');
}

const lines = [
    '// Auto-generated por scripts/build-locales.js. Não edite à mão.',
    '// Edite web/locales/*.json e rode "npm run build:locales".',
    'window.AquanetLocales = ' + JSON.stringify(locales, null, 2) + ';',
    'window.AquanetLocaleMeta = { default: "pt-BR", available: ["pt-BR", "en", "es", "fr", "de"] };',
    ''
];

fs.writeFileSync(outputPath, lines.join('\n'), 'utf-8');
console.log('[build-locales] web/locales/locales.js gerado.');
