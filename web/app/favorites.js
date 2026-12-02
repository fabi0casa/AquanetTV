/**
 * Aquanet TV - Controlador: favorites.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            toggleFavoriteCurrent() {
                const ch = this.channels[this.currentChannelIndex];
                if (!ch || ch.number === 0 || ch.type === 'static') return;
    
                this.store.toggleFavorite(ch.key);
                this.invalidateChannelCache();
                this.rebuildPlaylists();
    
                if (this.isGuideOpen) {
                    this.buildEPGGrid();
                    this.updateEPGSelection();
                }
                if (this.isMiniGuideOpen) this.buildMiniGuide();
    
                this.updateBannerForChannel(ch);
            }
    });
})();
