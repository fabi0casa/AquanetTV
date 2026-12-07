// Valida os JSONs de idioma e as chaves usadas no web/.
//
// Uso: node scripts/i18n-check.js  (ou npm run test:i18n)

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const localesDir = path.join(root, 'web', 'locales');
const baseFile = 'pt-br.json';
const files = ['pt-br.json', 'en.json', 'es.json', 'fr.json', 'de.json'];

function readJson(file) {
    const full = path.join(localesDir, file);
    if (!fs.existsSync(full)) {
        console.error('[i18n-check] Arquivo ausente:', file);
        process.exit(1);
    }
    try {
        return JSON.parse(fs.readFileSync(full, 'utf-8'));
    } catch (err) {
        console.error('[i18n-check] JSON inválido em', file, '-', err.message);
        process.exit(1);
    }
}

const base = readJson(baseFile);
const baseKeys = Object.keys(base);
const errors = [];

for (const file of files) {
    const dict = file === baseFile ? base : readJson(file);
    const keys = Object.keys(dict);

    for (const key of baseKeys) {
        if (!Object.prototype.hasOwnProperty.call(dict, key)) {
            errors.push(`${file}: falta a chave "${key}"`);
        } else if (dict[key] === '' || dict[key] === null || typeof dict[key] !== 'string') {
            errors.push(`${file}: valor vazio ou inválido em "${key}"`);
        }
    }

    for (const key of keys) {
        if (!Object.prototype.hasOwnProperty.call(base, key)) {
            errors.push(`${file}: chave extra "${key}" (não existe no pt-br.json)`);
        }
    }
}

function placeholders(text) {
    const found = [];
    String(text || '').replace(/\{(\w+)\}/g, function (_, name) {
        found.push(name);
        return _;
    });
    return found.sort().join(',');
}

for (const key of baseKeys) {
    const expected = placeholders(base[key]);
    for (const file of files) {
        if (file === baseFile) continue;
        const dict = readJson(file);
        if (!Object.prototype.hasOwnProperty.call(dict, key)) continue;
        const actual = placeholders(dict[key]);
        if (actual !== expected) {
            errors.push(`${file}: placeholders de "${key}" diferentes (esperado: [${expected}], atual: [${actual}])`);
        }
    }
}

// Chaves citadas no HTML/JS que não existem no pt-br.json.
const used = new Set();
const scanRoots = [path.join(root, 'web', 'index.html')];
const skipDirs = new Set(['icons', 'controles', 'locales']);

function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            if (skipDirs.has(entry.name)) continue;
            walk(path.join(dir, entry.name));
        } else if (/\.(js|html)$/.test(entry.name)) {
            scanRoots.push(path.join(dir, entry.name));
        }
    }
}
walk(path.join(root, 'web'));

for (const file of scanRoots) {
    if (file.endsWith('locales.js')) continue;
    const text = fs.readFileSync(file, 'utf-8');
    const attrRe = /data-i18n(?:-html|-placeholder|-title|-aria-label|-alt)?="([^"]+)"/g;
    let match;
    while ((match = attrRe.exec(text))) used.add(match[1]);
    const callRe = /\bt\(\s*['"]([^'"]+)['"]/g;
    while ((match = callRe.exec(text))) used.add(match[1]);
}

for (const key of used) {
    if (key.endsWith('.')) continue; // prefixo dinâmico, ex.: t('remote.actions.' + id)
    if (Object.prototype.hasOwnProperty.call(base, key)) continue;
    // Chave plural montada como base: `t('vod.series.seasons', { count })`
    // resolve para `.one` / `.other` no runtime.
    if (Object.prototype.hasOwnProperty.call(base, key + '.one') ||
        Object.prototype.hasOwnProperty.call(base, key + '.other')) continue;
    errors.push(`chave usada no código mas ausente no pt-br.json: "${key}"`);
}

if (errors.length) {
    console.error('[i18n-check] ' + errors.length + ' problema(s):');
    for (const error of errors) console.error('  - ' + error);
    process.exit(1);
}

console.log('[i18n-check] OK: ' + baseKeys.length + ' chaves em ' + files.length + ' idiomas.');
