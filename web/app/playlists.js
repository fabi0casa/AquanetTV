/**
 * Aquanet TV - Controlador: playlists.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            setPlaylist(id, options) {
                const opts = options || {};
                if (!this.playlists.some(p => p.id === id)) return;
    
                this.playlistId = id;
                this.invalidateChannelCache();
                this.store.saveSettings({ activePlaylistId: id });
                this.updatePlaylistFilterLabel();
                this.renderPlaylistChips();
    
                const visible = this.getVisibleChannels();
                let target = null;
    
                if (visible.length) {
                    if (id === 'all' && visible.length > 1) {
                        target = visible[1];
                    } else {
                        target = visible[0];
                    }
                }
    
                if (!opts.keepCurrent && target) {
                    const idx = this.channels.indexOf(target);
                    if (idx !== -1) this.tuneChannelByIndex(idx, true);
                }
    
                if (this.isGuideOpen) {
                    this.guideSelectedIndex = 0;
                    this.guideSelectedSlotIndex = 0;
                    this.buildEPGGrid();
                    this.updateEPGSelection();
                }
                if (this.isMiniGuideOpen) this.buildMiniGuide();
            },
    
            openPlaylistModal() {
                if (!this.isPowerOn || !this.modalPlaylist) return;
                this.closeSettings();
                this.isPlaylistModalOpen = true;
                this.modalSelectedPlaylist = this.playlistId;
                this.playlistModalCursor = Math.max(0, this.playlists.findIndex(p => p.id === this.playlistId));
                this.renderPlaylistOptions();
                this.modalPlaylist.classList.add('active');
                this.setActiveScreen('playlist');
            },
    
            closePlaylistModal() {
                if (!this.modalPlaylist) return;
                this.isPlaylistModalOpen = false;
                this.modalPlaylist.classList.remove('active');
                this.setActiveScreen(this.isGuideOpen ? 'guide' : 'tv');
            }
    });
})();
