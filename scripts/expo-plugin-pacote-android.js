// Config plugin: alinha o pacote das classes Kotlin/Java do Android com o
// `android.package` do app.json.
//
// O `expo prebuild` gera o pacote a partir do *nome* do app (renameTemplateAppName):
// "Aquanet TV" vira `com.aquanettv`. Já o namespace/applicationId do Gradle vem de
// `android.package` (`com.aquanet.iptv`). Quando os dois divergem, o Gradle falha
// com "Unresolved reference: R/BuildConfig" ou o app quebra ao abrir, porque o
// AndroidManifest aponta para uma classe que não existe.
//
// Este plugin reescreve as declarações e move os arquivos para a pasta do pacote
// correto. Vale para o build local e para o build remoto do EAS.

const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const EXTENSOES = ['.kt', '.java'];

function listarArquivos(dir, saida = []) {
    for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
        const caminho = path.join(dir, entrada.name);
        if (entrada.isDirectory()) listarArquivos(caminho, saida);
        else if (EXTENSOES.includes(path.extname(entrada.name))) saida.push(caminho);
    }
    return saida;
}

function pacoteDeclarado(conteudo) {
    const achado = conteudo.match(/^\s*package\s+([\w.`]+)/m);
    return achado ? achado[1].replace(/`/g, '') : null;
}

function trocarPacote(conteudo, de, para) {
    const antigo = de.replace(/\./g, '\\.');
    return conteudo
        .replace(new RegExp(`(package|namespace)(\\s+)${antigo}\\b`, 'g'), `$1$2${para}`)
        .replace(new RegExp(`(import\\s+)${antigo}\\.`, 'g'), `$1${para}.`)
        .replace(new RegExp(`"${antigo}"`, 'g'), `"${para}"`);
}

function removerPastasVazias(dir, raiz) {
    if (!fs.existsSync(dir) || dir === raiz) return;
    for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entrada.isDirectory()) removerPastasVazias(path.join(dir, entrada.name), raiz);
    }
    if (fs.readdirSync(dir).length === 0 && dir !== raiz) fs.rmdirSync(dir);
}

function ajustarFonte(base, pacote) {
    for (const arquivo of listarArquivos(base)) {
        const conteudo = fs.readFileSync(arquivo, 'utf8');
        const declarado = pacoteDeclarado(conteudo);
        if (!declarado || declarado === pacote) continue;

        fs.writeFileSync(arquivo, trocarPacote(conteudo, declarado, pacote), 'utf8');

        const destinoDir = path.join(base, ...pacote.split('.'));
        const destino = path.join(destinoDir, path.basename(arquivo));
        if (path.resolve(destino) === path.resolve(arquivo)) continue;
        fs.mkdirSync(destinoDir, { recursive: true });
        fs.renameSync(arquivo, destino);
    }
    removerPastasVazias(base, base);
}

module.exports = function withPacoteAndroid(config) {
    return withDangerousMod(config, [
        'android',
        (cfg) => {
            const pacote = cfg.android && cfg.android.package;
            if (!pacote) return cfg;

            const fontes = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src');
            if (!fs.existsSync(fontes)) return cfg;

            for (const conjunto of fs.readdirSync(fontes, { withFileTypes: true })) {
                if (!conjunto.isDirectory()) continue;
                const base = path.join(fontes, conjunto.name, 'java');
                if (fs.existsSync(base)) ajustarFonte(base, pacote);
            }
            return cfg;
        },
    ]);
};
