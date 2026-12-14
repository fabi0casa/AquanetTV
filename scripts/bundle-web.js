// Gera bundledHtml.js: embute HTML, CSS, scripts, ícones e hls.js em um único módulo.
//
// Uso: npm run bundle:web  (ou node scripts/bundle-web.js)

const fs = require('fs');
const path = require('path');
const { resizePng } = require('./png-resize');

const rootDir = path.join(__dirname, '..');
const webDir = path.join(rootDir, 'web');
const iconsDir = path.join(webDir, 'icons');

const usedIconNames = [
    'antena.png',
    'aquanet-nosignal-1.png',
    'aquanet-nosignal-2.png',
    'volume-max.png',
    'volume-med.png',
    'volume-min.png',
    'volume-zero.png',
    'tv.png'
];

// Miniaturas dos controles: qualquer imagem em web/controles entra no bundle.
// O bundle embute uma versão reduzida (as fotos chegam a 2500 px de altura e
// aparecem em ~110 px); os arquivos originais não são alterados.
const CONTROLLER_MAX_SIDE = 480;

const controllersDir = path.join(webDir, 'controles');
const controllerMimes = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml'
};
// As fotos ficam em subpastas por família (firetv/, google/, lg/, samsung/).
function listControllerImages(dir, prefix) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const relative = prefix ? prefix + '/' + entry.name : entry.name;
        if (entry.isDirectory()) return listControllerImages(path.join(dir, entry.name), relative);
        return controllerMimes[path.extname(entry.name).toLowerCase()] ? [relative] : [];
    });
}
const usedControllerImages = fs.existsSync(controllersDir) ? listControllerImages(controllersDir, '') : [];

// Ícones alternativos de cada tema, embutidos com o prefixo "<tema>/" para que
// window.__AQUANET_ICONS["<tema>/<arquivo>"] exista também nas versões compiladas.
const themedIconNames = ['aquanet-nosignal-1.png', 'aquanet-nosignal-2.png', 'volume-max.png',
    'volume-med.png', 'volume-min.png', 'volume-zero.png'];
const themedIconDirs = ['dorfic', 'yellowaero', 'redaero', 'cyber', 'neobrutalism'];

const icons = {};
for (const file of usedIconNames) {
    const filePath = path.join(iconsDir, file);
    if (fs.existsSync(filePath)) {
        const buf = fs.readFileSync(filePath);
        icons[file] = `data:image/png;base64,${buf.toString('base64')}`;
    }
}

for (const dir of themedIconDirs) {
    for (const file of themedIconNames) {
        const filePath = path.join(iconsDir, dir, file);
        if (!fs.existsSync(filePath)) {
            console.warn(`[bundle-web] Icone ${dir} nao encontrado:`, file);
            continue;
        }
        icons[`${dir}/${file}`] = `data:image/png;base64,${fs.readFileSync(filePath).toString('base64')}`;
    }
}

let controllerBytesBefore = 0;
let controllerBytesAfter = 0;

for (const file of usedControllerImages) {
    const filePath = path.join(controllersDir, file);
    const mime = controllerMimes[path.extname(file).toLowerCase()];
    if (fs.existsSync(filePath) && mime) {
        const original = fs.readFileSync(filePath);
        const buf = mime === 'image/png' ? resizePng(original, CONTROLLER_MAX_SIDE) : original;
        controllerBytesBefore += original.length;
        controllerBytesAfter += buf.length;
        icons[`controles/${file}`] = `data:${mime};base64,${buf.toString('base64')}`;
    }
}

if (controllerBytesBefore) {
    console.log(
        '[bundle-web] Controles:', usedControllerImages.length, 'imagens,',
        Math.round(controllerBytesBefore / 1024), 'KB ->',
        Math.round(controllerBytesAfter / 1024), 'KB'
    );
}

// Papeis de parede e imagens grandes do tema ficam em web/media e entram no
// bundle como data URI, para o APK nao depender de nenhum arquivo externo.
// O PNG entra reduzido (o papel de parede chega a 2560 px e aparece em tela
// cheia); os arquivos originais continuam intactos em web/media.
const MEDIA_MAX_SIDE = 1440;
const mediaDir = path.join(webDir, 'media');
const media = {};
if (fs.existsSync(mediaDir)) {
    for (const file of fs.readdirSync(mediaDir, { withFileTypes: true })) {
        const mime = controllerMimes[path.extname(file.name).toLowerCase()];
        if (!file.isFile() || !mime) continue;
        const original = fs.readFileSync(path.join(mediaDir, file.name));
        const buf = mime === 'image/png' ? resizePng(original, MEDIA_MAX_SIDE) : original;
        if (buf !== original) {
            console.log(
                '[bundle-web] Midia:', file.name,
                Math.round(original.length / 1024), 'KB ->', Math.round(buf.length / 1024), 'KB'
            );
        }
        media[file.name] = `data:${mime};base64,${buf.toString('base64')}`;
    }
}

function inlineIcons(text) {
    let out = text;
    for (const [name, dataUri] of Object.entries(icons)) {
        out = out.split(`icons/${name}`).join(dataUri);
    }
    for (const [name, dataUri] of Object.entries(media)) {
        out = out.split(`../../media/${name}`).join(dataUri);
        out = out.split(`../media/${name}`).join(dataUri);
        out = out.split(`media/${name}`).join(dataUri);
    }
    return out;
}

let html = fs.readFileSync(path.join(webDir, 'index.html'), 'utf-8');
html = inlineIcons(html);

// Inline todos os estilos locais, na ordem em que aparecem no HTML.
// Tema DORFic continua sempre carregado; so vale quando o <html> tem a classe theme-dorfic.
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (match, href) => {
    if (/^https?:\/\//i.test(href)) return match;
    const filePath = path.join(webDir, href);
    if (!fs.existsSync(filePath)) {
        console.warn('[bundle-web] Estilo nao encontrado:', href);
        return match;
    }
    const css = inlineIcons(fs.readFileSync(filePath, 'utf-8'));
    return `<style>\n${css}\n</style>`;
});

// Injeta o mapa de ícones antes de qualquer script local.
const iconMapScript = `<script>window.__AQUANET_ICONS = ${JSON.stringify(icons)};window.aquanetAsset = function (name) { return (window.__AQUANET_ICONS && window.__AQUANET_ICONS[name]) || ('icons/' + name); };</script>`;
html = html.replace('</head>', `${iconMapScript}\n</head>`);

// Inline o hls.js local (se instalado) para funcionar offline no APK.
const hlsPath = path.join(rootDir, 'node_modules', 'hls.js', 'dist', 'hls.min.js');
if (fs.existsSync(hlsPath)) {
    const hlsCode = fs.readFileSync(hlsPath, 'utf-8');
    html = html.replace(
        /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/hls\.js@latest"><\/script>/,
        `<script>\n${hlsCode}\n</script>`
    );
} else {
    console.warn('[bundle-web] hls.js local nao encontrado; mantendo CDN.');
}

// Inline todos os scripts locais na ordem em que aparecem.
html = html.replace(/<script src="([^"]+)"><\/script>/g, (match, src) => {
    if (/^https?:\/\//i.test(src)) return match;
    const filePath = path.join(webDir, src);
    if (!fs.existsSync(filePath)) {
        console.warn('[bundle-web] Script não encontrado:', src);
        return match;
    }
    const code = inlineIcons(fs.readFileSync(filePath, 'utf-8'));
    return `<script>\n${code}\n</script>`;
});

const bundledJsContent = `// Auto-generated bundled HTML for React Native WebView
export const BUNDLED_HTML = ${JSON.stringify(html)};
export default BUNDLED_HTML;
`;

fs.writeFileSync(path.join(rootDir, 'bundledHtml.js'), bundledJsContent, 'utf-8');
console.log('bundledHtml.js gerado. Tamanho:', Math.round(bundledJsContent.length / 1024), 'KB');
