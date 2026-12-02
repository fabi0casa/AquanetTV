/**
 * Aquanet TV - Controlador: settings-account.
 */
(function () {
    'use strict';

    const { formatUnixDate } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
            renderSettingsAccount() {
                const el = document.getElementById('settings-account-info');
                this.renderSettingsAccounts();
                if (!el) return;
    
                const cfg = this.providerData ? this.providerData.config : window.GenericIPTVManager.getSavedConfig();
                if (!cfg) {
                    el.innerText = 'Nenhuma conta conectada agora. Escolha uma conta salva abaixo ou adicione uma nova.';
                    return;
                }
    
                const typeNames = { xtream: 'Xtream Codes', ezhome: 'EzhomeTech', fasto: 'FastoCloud', m3u: 'Lista M3U' };
                const lines = [];
                lines.push(`Provedor: ${typeNames[cfg.type] || cfg.type}`);
    
                if (cfg.server) lines.push(`Servidor: ${cfg.server}`);
                if (cfg.username) lines.push(`Usuário: ${cfg.username}`);
                if (cfg.m3uUrl) lines.push(`Lista M3U: ${cfg.m3uUrl}`);
    
                const meta = this.providerData ? this.providerData.meta : null;
                if (meta && meta.userInfo) {
                    lines.push(`Situação da conta: ${meta.userInfo.status || 'Ativa'}`);
                    if (meta.userInfo.exp_date) lines.push(`Válida até: ${formatUnixDate(meta.userInfo.exp_date)}`);
                    if (meta.userInfo.max_connections) lines.push(`Conexões permitidas: ${meta.userInfo.max_connections}`);
                }
    
                const total = Math.max(0, this.channels.length - 1);
                lines.push(`Canais ao vivo: ${total}`);
                if (this.providerData && this.providerData.categories) {
                    lines.push(`Categorias: ${this.providerData.categories.length}`);
                }
                if (this.vodCatsLoaded) {
                    lines.push(`Categorias VOD: ${this.vod.movieCats.length} de filmes | ${this.vod.seriesCats.length} de séries`);
                }
    
                el.innerText = lines.join('\n');
            }
    });
})();
