// Aquanet TV - app nativo do Windows (Electron).
//
// A interface é servida por um protocolo próprio e estável (aquanet://app), e o
// Chromium roda com webSecurity desligado: assim as APIs do provedor e os
// segmentos HLS podem ser carregados sem as restrições de CORS que bloqueiam o
// app no navegador.
//
// O protocolo fixo (em vez de http://127.0.0.1:<porta aleatória>) garante que o
// localStorage continue na mesma origem entre execuções, preservando as escolhas
// do usuário e a playlist IPTV.

const { app, BrowserWindow, protocol, session } = require('electron');
const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, 'app');
const ORIGIN = 'aquanet://app';
const TIPOS = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

// Precisa ser chamado antes de app.whenReady(): torna o esquema "padrão"
// (com origem própria) e seguro, habilitando localStorage/sessionStorage.
protocol.registerSchemesAsPrivileged([
    {
        scheme: 'aquanet',
        privileges: {
            standard: true,
            secure: true,
            supportFetchAPI: true,
            stream: true
        }
    }
]);

// Servidores de stream de provedores IPTV costumam usar um IP literal com
// certificado autoassinado. O Chromium promove o redirecionamento HTTP para
// HTTPS e, sem essa exceção, o hls.js falha com ERR_CERT_AUTHORITY_INVALID e o
// app mostra "SEM SINAL".
//
// A exceção vale apenas para IPs literais e para o domínio do provedor usado
// por este app; qualquer outro domínio continua com a validação normal do
// Chromium (callback -3 = decisão padrão).
const DOMINIOS_DO_PROVEDOR = ['newlive7.top'];

function ehEnderecoIp(hostname) {
    if (!hostname) return false;
    let host = hostname;
    if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1);
    return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':');
}

function ehDominioDoProvedor(hostname) {
    if (!hostname) return false;
    const host = String(hostname).toLowerCase().replace(/\.$/, '');
    return DOMINIOS_DO_PROVEDOR.some(dominio => host === dominio || host.endsWith(`.${dominio}`));
}

function aceitarCertificadoDoProvedor() {
    session.defaultSession.setCertificateVerifyProc((request, callback) => {
        const host = request.hostname;
        const doProvedor = ehEnderecoIp(host) || ehDominioDoProvedor(host);
        if (doProvedor && request.errorCode !== 0) {
            callback(0);
            return;
        }
        callback(-3);
    });
}

function registrarProtocolo() {
    protocol.handle('aquanet', async (request) => {
        let caminho;
        try {
            caminho = decodeURIComponent(new URL(request.url).pathname || '/');
        } catch (err) {
            caminho = '/';
        }

        const relativo = caminho === '/' ? 'index.html' : caminho.replace(/^\/+/, '');
        const arquivo = path.join(appDir, relativo);
        const rel = path.relative(appDir, arquivo);

        if (rel.startsWith('..') || path.isAbsolute(rel) || !fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) {
            return new Response('Arquivo não encontrado', {
                status: 404,
                headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            });
        }

        const dados = await fs.promises.readFile(arquivo);
        return new Response(dados, {
            status: 200,
            headers: {
                'Content-Type': TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream'
            }
        });
    });
}

function criarJanela() {
    // Windows usa .ico; Linux usa .png (copiado pelo script de build).
    const iconPath = path.join(appDir, process.platform === 'linux' ? 'icon.png' : 'icon.ico');
    const janela = new BrowserWindow({
        width: 1280,
        height: 720,
        minWidth: 800,
        minHeight: 450,
        title: 'Aquanet TV',
        backgroundColor: '#050a14',
        autoHideMenuBar: true,
        show: false,
        icon: fs.existsSync(iconPath) ? iconPath : undefined,
        webPreferences: {
            // Sem CORS e sem bloqueio de conteúdo misto: o provedor IPTV é acessado direto.
            webSecurity: false,
            allowRunningInsecureContent: true,
            contextIsolation: true,
            nodeIntegration: false,
            backgroundThrottling: false
        }
    });

    janela.setMenuBarVisibility(false);
    janela.once('ready-to-show', () => janela.show());

    janela.webContents.on('before-input-event', (evento, entrada) => {
        if (entrada.type === 'keyDown' && entrada.key === 'F11') {
            janela.setFullScreen(!janela.isFullScreen());
            evento.preventDefault();
        }
    });

    janela.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    janela.loadURL(`${ORIGIN}/index.html`);
}

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// No Linux o sandbox do Chromium exige o chrome-sandbox com setuid root (ou
// user namespaces liberados no sistema). Como o app Linux é distribuído como
// pasta portátil, sem instalação, desligamos o sandbox só nessa plataforma
// para o executável abrir direto.
if (process.platform === 'linux') app.commandLine.appendSwitch('no-sandbox');

app.whenReady().then(() => {
    aceitarCertificadoDoProvedor();
    registrarProtocolo();
    criarJanela();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) criarJanela();
    });
});

app.on('window-all-closed', () => app.quit());
