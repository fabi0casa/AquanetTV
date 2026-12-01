// Aquanet TV - app nativo do Windows (Electron).
//
// A interface é servida por um servidor local em 127.0.0.1 e o Chromium roda com
// webSecurity desligado: assim as APIs do provedor e os segmentos HLS podem ser
// carregados sem as restrições de CORS que bloqueiam o app no navegador.

const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const http = require('http');
const path = require('path');

const appDir = path.join(__dirname, 'app');
const TIPOS = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml'
};

function iniciarServidor() {
    return new Promise((resolve, reject) => {
        const servidor = http.createServer((req, res) => {
            const caminho = decodeURIComponent(String(req.url || '/').split('?')[0]);
            const relativo = caminho === '/' ? 'index.html' : caminho.replace(/^\/+/, '');
            const arquivo = path.join(appDir, relativo);

            if (!arquivo.startsWith(appDir) || !fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) {
                res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('Arquivo não encontrado');
                return;
            }

            res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream' });
            fs.createReadStream(arquivo).pipe(res);
        });

        servidor.on('error', reject);
        servidor.listen(0, '127.0.0.1', () => resolve(servidor));
    });
}

function criarJanela(porta) {
    const janela = new BrowserWindow({
        width: 1280,
        height: 720,
        minWidth: 800,
        minHeight: 450,
        title: 'Aquanet TV',
        backgroundColor: '#050a14',
        autoHideMenuBar: true,
        show: false,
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
    janela.loadURL(`http://127.0.0.1:${porta}/index.html`);
}

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

app.whenReady().then(async () => {
    const servidor = await iniciarServidor();
    criarJanela(servidor.address().port);

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) criarJanela(servidor.address().port);
    });
});

app.on('window-all-closed', () => app.quit());
