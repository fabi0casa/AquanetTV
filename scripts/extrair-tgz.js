// Extrator mínimo de .tar.gz em JavaScript puro.
//
// Usado no lugar do `tar` do sistema, que falha neste computador quando o
// caminho do projeto tem acento ("C:\Users\Fábio\..."). Lê o formato ustar
// (com os cabeçalhos pax e GNU long name que o npm usa) e grava apenas os
// arquivos cujo caminho começa com o prefixo informado.

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function lerNumero(bloco, inicio, tamanho) {
    const texto = bloco.toString('utf8', inicio, inicio + tamanho).replace(/\0/g, '').trim();
    return texto ? parseInt(texto, 8) || 0 : 0;
}

function lerTexto(bloco, inicio, tamanho) {
    return bloco.toString('utf8', inicio, inicio + tamanho).replace(/\0.*$/s, '');
}

function lerPax(corpo) {
    const dados = {};
    let resto = corpo;
    while (resto.length) {
        const espaco = resto.indexOf(' ');
        if (espaco < 0) break;
        const tamanho = parseInt(resto.slice(0, espaco).toString('utf8'), 10);
        if (!tamanho) break;
        const registro = resto.slice(espaco + 1, tamanho - 1).toString('utf8');
        const igual = registro.indexOf('=');
        if (igual > 0) dados[registro.slice(0, igual)] = registro.slice(igual + 1);
        resto = resto.slice(tamanho);
    }
    return dados;
}

function extrairTgz(arquivo, destino, prefixo) {
    const dados = zlib.gunzipSync(fs.readFileSync(arquivo));
    let posicao = 0;
    let nomeLongo = '';
    let pax = {};

    while (posicao + 512 <= dados.length) {
        const bloco = dados.slice(posicao, posicao + 512);
        posicao += 512;
        if (bloco.every((byte) => byte === 0)) break;

        const tamanho = lerNumero(bloco, 124, 12);
        const tipo = lerTexto(bloco, 156, 1);
        const corpo = dados.slice(posicao, posicao + tamanho);
        posicao += Math.ceil(tamanho / 512) * 512;

        if (tipo === 'x') {
            pax = lerPax(corpo);
            continue;
        }
        if (tipo === 'g') continue;
        if (tipo === 'L') {
            nomeLongo = lerTexto(corpo, 0, corpo.length);
            continue;
        }

        let nome = nomeLongo || pax.path || lerTexto(bloco, 0, 100);
        if (!nomeLongo && !pax.path) {
            const prefixoUstar = lerTexto(bloco, 345, 155);
            if (prefixoUstar) nome = `${prefixoUstar}/${nome}`;
        }
        nomeLongo = '';
        pax = {};

        const relativo = nome.replace(/^\.\//, '');
        if (!relativo.startsWith(prefixo)) continue;
        const saida = path.join(destino, relativo.slice(prefixo.length));
        if (tipo === '5') {
            fs.mkdirSync(saida, { recursive: true });
            continue;
        }
        if (tipo !== '0' && tipo !== '') continue;
        fs.mkdirSync(path.dirname(saida), { recursive: true });
        fs.writeFileSync(saida, corpo);
    }
}

module.exports = { extrairTgz };
