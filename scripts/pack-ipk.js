// Empacota uma web app no formato .ipk (webOS TV) sem depender do webOS CLI.
// O .ipk é um arquivo "ar" com debian-binary, control.tar.gz e data.tar.gz.
//
// Uso: node scripts/pack-ipk.js <pasta-do-app> <pasta-de-saida>

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.join(__dirname, '..');

function falhar(mensagem) {
    console.error('[pack-ipk]', mensagem);
    process.exit(1);
}

const appDir = process.argv[2] ? path.resolve(root, process.argv[2]) : '';
const outDir = process.argv[3] ? path.resolve(root, process.argv[3]) : '';

if (!appDir || !outDir) {
    falhar('Uso: node scripts/pack-ipk.js <pasta-do-app> <pasta-de-saida>');
}

const appinfoPath = path.join(appDir, 'appinfo.json');
if (!fs.existsSync(appinfoPath)) {
    falhar(`appinfo.json não encontrado em ${appDir}.`);
}

let appinfo;
try {
    appinfo = JSON.parse(fs.readFileSync(appinfoPath, 'utf-8'));
} catch (err) {
    falhar(`appinfo.json inválido: ${err.message}`);
}

const id = String(appinfo.id || '').trim();
const version = String(appinfo.version || '').trim();
if (!/^[A-Za-z0-9._-]+$/.test(id)) falhar('O campo "id" do appinfo.json é obrigatório e deve ser um identificador válido.');
if (!/^\d+\.\d+\.\d+$/.test(version)) falhar('O campo "version" do appinfo.json deve seguir o formato X.Y.Z.');

/* ------------------------------- tar (ustar) ------------------------------- */

function tarHeader(name, size, mode, mtime) {
    const header = Buffer.alloc(512, 0);

    const escrever = (texto, offset, tamanho) => {
        header.write(String(texto).slice(0, tamanho), offset, tamanho, 'utf-8');
    };
    const octal = (valor, offset, tamanho) => {
        // Tamanho fixo em octal, terminado em NUL (padrão ustar).
        const texto = valor.toString(8).padStart(tamanho - 1, '0');
        header.write(texto, offset, tamanho - 1, 'ascii');
        header[offset + tamanho - 1] = 0;
    };

    escrever(name, 0, 100);
    octal(mode, 100, 8);
    octal(0, 108, 8);
    octal(0, 116, 8);
    octal(size, 124, 12);
    octal(mtime, 136, 12);
    header.write('        ', 148, 8, 'ascii'); // checksum provisório (espaços)
    header.write('0', 156, 1, 'ascii');        // arquivo normal
    header.write('ustar\0', 257, 6, 'ascii');
    header.write('00', 263, 2, 'ascii');
    escrever('root', 265, 32);
    escrever('root', 297, 32);
    octal(0, 329, 8);
    octal(0, 337, 8);

    let soma = 0;
    for (let i = 0; i < 512; i++) soma += header[i];
    header.write(`${soma.toString(8).padStart(6, '0')}\0 `, 148, 8, 'ascii');

    return header;
}

function criarTar(arquivos) {
    const partes = [];
    const mtime = Math.floor(Date.now() / 1000);

    for (const arquivo of arquivos) {
        const dados = fs.readFileSync(arquivo.origem);
        partes.push(tarHeader(arquivo.destino, dados.length, 0o644, mtime));
        partes.push(dados);
        const sobra = dados.length % 512;
        if (sobra !== 0) partes.push(Buffer.alloc(512 - sobra, 0));
    }

    partes.push(Buffer.alloc(1024, 0)); // fim do arquivo tar
    return Buffer.concat(partes);
}

/* ---------------------------------- ar ----------------------------------- */

function membroAr(nome, dados) {
    if (nome.length > 16) falhar(`Nome de membro "ar" muito longo: ${nome}`);

    const header = Buffer.alloc(60, ' ');
    header.write(nome, 0, 16, 'ascii');
    header.write(String(Math.floor(Date.now() / 1000)), 16, 12, 'ascii');
    header.write('0', 28, 6, 'ascii');
    header.write('0', 34, 6, 'ascii');
    header.write('100644', 40, 8, 'ascii');
    header.write(String(dados.length), 48, 10, 'ascii');
    header.write('`\n', 58, 2, 'ascii');

    const partes = [header, dados];
    if (dados.length % 2 !== 0) partes.push(Buffer.from('\n', 'ascii'));
    return Buffer.concat(partes);
}

/* -------------------------------- pacote --------------------------------- */

const arquivosApp = fs.readdirSync(appDir)
    .filter(nome => fs.statSync(path.join(appDir, nome)).isFile())
    .sort()
    .map(nome => ({ origem: path.join(appDir, nome), destino: `./${nome}` }));

if (!arquivosApp.some(arquivo => arquivo.destino === `./${appinfo.main || 'index.html'}`)) {
    falhar(`O arquivo principal "${appinfo.main || 'index.html'}" não existe em ${appDir}.`);
}

const tamanhoKb = Math.max(1, Math.round(
    arquivosApp.reduce((total, arquivo) => total + fs.statSync(arquivo.origem).size, 0) / 1024
));

const descricao = String(appinfo.title || 'Aquanet TV');
const vendor = String(appinfo.vendor || 'Aquanet');

const control = [
    `Package: ${id}`,
    `Version: ${version}`,
    'Architecture: all',
    'Section: misc',
    'Priority: optional',
    `Maintainer: ${vendor} <${vendor.toLowerCase().replace(/[^a-z0-9]+/g, '')}@aquanet.tv>`,
    `Installed-Size: ${tamanhoKb}`,
    'webOS-Package-Version: 3',
    `Description: ${descricao}`,
    ` ${descricao} para webOS TV (Aquanet).`,
    ''
].join('\n');

function tarComBuffer(nome, conteudo) {
    const dados = Buffer.isBuffer(conteudo) ? conteudo : Buffer.from(conteudo, 'utf-8');
    const mtime = Math.floor(Date.now() / 1000);
    const partes = [tarHeader(nome, dados.length, 0o644, mtime), dados];
    const sobra = dados.length % 512;
    if (sobra !== 0) partes.push(Buffer.alloc(512 - sobra, 0));
    partes.push(Buffer.alloc(1024, 0));
    return Buffer.concat(partes);
}

const controlGz = zlib.gzipSync(tarComBuffer('./control', control), { level: 9 });
const dataGz = zlib.gzipSync(criarTar(arquivosApp), { level: 9 });

const ipk = Buffer.concat([
    Buffer.from('!<arch>\n', 'ascii'),
    membroAr('debian-binary', Buffer.from('2.0\n', 'ascii')),
    membroAr('control.tar.gz', controlGz),
    membroAr('data.tar.gz', dataGz)
]);

fs.mkdirSync(outDir, { recursive: true });
const saida = path.join(outDir, `${id}_${version}_all.ipk`);
fs.writeFileSync(saida, ipk);

console.log(`[pack-ipk] ${path.relative(root, saida)} gerado (${Math.round(ipk.length / 1024)} KB, ${arquivosApp.length} arquivos).`);
