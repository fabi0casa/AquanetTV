/**
 * Aquanet TV - Controlador: provider.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            async loadIPTVConfig(config, options) {
                const opts = options && typeof options === 'object' ? options : {};
                this.showLoginStatus('Sintonizando satélite e baixando canais...', 'connecting');
                const data = await window.GenericIPTVManager.loadProvider(config);
                if (!data || !data.channels || !data.channels.length) {
                    throw new Error('Nenhum canal ativo retornado pelo provedor.');
                }
    
                // Guarda a conta (com a senha) e a deixa ativa: os favoritos passam a ser os dela.
                this.store.upsertAccount(config, opts.accountId);
    
                window.GenericIPTVManager.saveConfig(config);
    
                this.vodCatsLoaded = false;
                this.vodCatsLoading = false;
                this.vodCatsError = '';
                this.vod = { movieCats: [], seriesCats: [], items: { movie: {}, series: {} }, searchIndex: { movie: null, series: null }, categoryCounts: { movie: null, series: null } };
                this.vodCategoryId = null;
                this.vodItemsError = '';
                this.vodLoadingCat = null;
                this.vodLoadToken++;
                this.vodCountsLoading = null;
                this.epgFetched = new Set();
    
                this.setProviderData(data);
    
                this.closeLoginModal();
                if (this.isSettingsOpen) this.closeSettings();
                this.restoreLastChannel();
                this.renderSettingsAccount();
                this.renderLoginAccounts();
                this.showBanner(6000);
            },
    
            restoreLastChannel() {
                this.providerReady = true;
                const savedKey = this.initialChannelKey || this.store.getSettings().lastChannelKey;
                let target = null;
    
                if (savedKey) {
                    target = this.channels.find(ch => ch.key === savedKey) || null;
                }
    
                if (target && !this.getVisibleChannels().includes(target)) {
                    this.playlistId = 'all';
                    this.store.saveSettings({ activePlaylistId: 'all' });
                    this.renderPlaylistChips();
                    this.updatePlaylistFilterLabel();
                }
    
                if (!target) {
                    const visible = this.getVisibleChannels();
                    target = visible.find(ch => ch.number !== 0) || this.channels[0];
                }
    
                const idx = this.channels.indexOf(target);
                if (idx !== -1) {
                    this.tuneChannelByIndex(idx, true);
                } else if (this.channels.length > 1) {
                    this.tuneChannelByIndex(1, true);
                }
            },
    
            handleLogout() {
                window.GenericIPTVManager.clearConfig();
                // A conta continua salva na lista; só deixa de estar ativa.
                this.store.setActiveAccountId(null);
                this.store.saveSettings({ lastChannelKey: null, lastChannelName: null, activePlaylistId: 'all' });
                this.providerReady = false;
                this.initialChannelKey = null;
                this.providerData = null;
                this.vodCatsLoaded = false;
                this.vodCatsLoading = false;
                this.vodCatsError = '';
                this.vod = { movieCats: [], seriesCats: [], items: { movie: {}, series: {} }, searchIndex: { movie: null, series: null }, categoryCounts: { movie: null, series: null } };
                this.vodCategoryId = null;
                this.vodItemsError = '';
                this.vodLoadingCat = null;
                this.vodLoadToken++;
                this.vodCountsLoading = null;
                this.loadStaticChannel();
                this.playlistId = 'all';
                this.rebuildPlaylists();
                this.closeSettings();
                this.tuneChannelByIndex(0, true);
                this.renderSettingsAccount();
                this.openLoginModal();
            },
    
            async initGenericIPTV() {
                const account = this.store.getActiveAccount();
                const saved = (account && this.accountConfig(account)) || window.GenericIPTVManager.getSavedConfig();
                if (saved) {
                    try {
                        await this.loadIPTVConfig(saved, account ? { accountId: account.id } : undefined);
                        return;
                    } catch (err) {
                        console.warn('[IPTV] Provedor salvo falhou na inicialização:', err.message);
                        this.openLoginModal(err.message);
                        return;
                    }
                }
                this.openLoginModal();
            }
    });
})();
