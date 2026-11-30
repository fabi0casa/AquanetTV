// Exporta o HTML completo (CSS, JS, ícones e hls.js embutidos) para um arquivo único.
// Usado pelos builds de LG webOS e do aplicativo nativo do Windows.
//
// Uso: node scripts/export-html.js <arquivo-de-saida.html>

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const bundlePath = path.join(root, 'bundledHtml.js');
const outPath = process.argv[2];

if (!outPath) {
    console.error('[export-html] Uso: node scripts/export-html.js <arquivo-de-saida.html>');
    process.exit(1);
}

if (!fs.existsSync(bundlePath)) {
    console.error('[export-html] bundledHtml.js não encontrado. Rode "npm run bundle:web" antes.');
    process.exit(1);
}

const source = fs.readFileSync(bundlePath, 'utf-8');
const marker = 'export const BUNDLED_HTML = ';
const markerAt = source.indexOf(marker);

if (markerAt === -1) {
    console.error('[export-html] Não foi possível localizar BUNDLED_HTML em bundledHtml.js.');
    process.exit(1);
}

const literal = source.slice(markerAt + marker.length).trim();
const literalEnd = literal.lastIndexOf('";');

if (literalEnd === -1) {
    console.error('[export-html] BUNDLED_HTML está em um formato inesperado.');
    process.exit(1);
}

let html;
try {
    html = JSON.parse(literal.slice(0, literalEnd + 1));
} catch (err) {
    console.error('[export-html] Falha ao ler BUNDLED_HTML:', err.message);
    process.exit(1);
}

const target = path.resolve(root, outPath);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, html, 'utf-8');

console.log(`[export-html] ${path.relative(root, target)} gerado (${Math.round(html.length / 1024)} KB).`);
