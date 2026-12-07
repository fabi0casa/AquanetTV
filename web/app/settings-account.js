/**
 * Aquanet TV - Controlador: settings-account.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            renderSettingsAccount() {
                const el = document.getElementById('settings-account-info');
                this.renderSettingsAccounts();
                if (!el) return;
    
                const cfg = this.providerData ? this.providerData.config : window.GenericIPTVManager.getSavedConfig();
                if (!cfg) {
                    el.innerText = t('accounts.noneConnected');
                    return;
                }
    
                const lines = [];
                lines.push(t('settings.account.provider', { name: t('accounts.type.' + cfg.type) }));
    
                if (cfg.server) lines.push(t('settings.account.server', { value: cfg.server }));
                if (cfg.username) lines.push(t('settings.account.user', { value: cfg.username }));
                if (cfg.m3uUrl) lines.push(t('settings.account.m3u', { value: cfg.m3uUrl }));
    
                const meta = this.providerData ? this.providerData.meta : null;
                if (meta && meta.userInfo) {
                    lines.push(t('settings.account.status', { value: meta.userInfo.status || t('settings.account.statusActive') }));
                    if (meta.userInfo.exp_date) lines.push(t('settings.account.expires', { value: window.AquanetI18n.formatUnixDate(meta.userInfo.exp_date) }));
                    if (meta.userInfo.max_connections) lines.push(t('settings.account.connections', { value: meta.userInfo.max_connections }));
                }
    
                const total = Math.max(0, this.channels.length - 1);
                lines.push(t('settings.account.liveChannels', { count: total }));
                if (this.providerData && this.providerData.categories) {
                    lines.push(t('settings.account.categories', { count: this.providerData.categories.length }));
                }
                if (this.vodCatsLoaded) {
                    lines.push(t('settings.account.vodCategories', { movies: this.vod.movieCats.length, series: this.vod.seriesCats.length }));
                }
    
                el.innerText = lines.join('\n');
            }
    });
})();
