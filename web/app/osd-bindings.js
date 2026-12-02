/**
 * Aquanet TV - Controlador: osd-bindings.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            bindOSDInteractions() {
                const bind = (id, fn) => {
                    const el = document.getElementById(id);
                    if (el) el.addEventListener('click', fn);
                };
    
                bind('hint-red-vod', () => this.openVod());
                bind('hint-green-playlist', () => this.openPlaylistModal());
                bind('hint-options', () => this.toggleFavoriteCurrent());
                bind('hint-mini-guide', () => this.toggleMiniGuide());
                bind('hint-quick-actions', () => this.toggleQuickActions(true));
                bind('epg-hint-quick-actions', () => this.toggleQuickActions(true));
                bind('btn-banner-settings', () => {
                    if (this.profileHasColors()) this.openSettings('account');
                    else this.toggleQuickActions(true);
                });
    
                const quickList = document.getElementById('quick-actions-list');
                if (quickList) {
                    quickList.addEventListener('click', (e) => {
                        const btn = e.target.closest('[data-quick-action]');
                        if (btn) this.runQuickAction(btn.getAttribute('data-quick-action'));
                    });
                }
                bind('btn-quick-actions-close', () => this.toggleQuickActions(false));
    
                bind('epg-hint-red', () => this.openVod());
                bind('epg-hint-green', () => this.openPlaylistModal());
                bind('epg-hint-yellow', () => this.toggleReminderForSelected());
                bind('epg-hint-blue', () => this.openSettings('account'));
    
                const bar = document.getElementById('epg-playlist-bar');
                if (bar) {
                    bar.addEventListener('click', (e) => {
                        const btn = e.target.closest('[data-playlist]');
                        if (btn) this.setPlaylist(btn.getAttribute('data-playlist'));
                    });
                }
    
                const bannerTopRow = document.querySelector('.banner-top-row');
                if (bannerTopRow) {
                    bannerTopRow.addEventListener('click', (e) => {
                        if (e.target.closest('#btn-banner-settings')) return;
                        if (this.isBannerVisible && this.bannerChannelKey !== (this.channels[this.currentChannelIndex] || {}).key) {
                            this.confirmBannerTune();
                        }
                    });
                }
            }
    });
})();
