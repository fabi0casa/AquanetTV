/**
 * Aquanet TV - Controlador: vod-open.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            openVod() {
                if (!this.isPowerOn || !this.modalVod) return;
                this.closeGuide();
                this.closeMiniGuide();
                this.closeSettings();
                this.hideBanner();
                this.suspendLivePlayback();
    
                this.isVodOpen = true;
                this.vodView = 'list';
                this.vodFocusArea = 'categories';
                this.vodFocusIndex = 0;
                this.vodPage = 0;
                this.clearVodSearch(true);
                this.modalVod.classList.add('active');
                this.setActiveScreen('vod');
                this.setVodTab(this.vodTab);
    
                const providerType = this.providerData ? this.providerData.providerType : null;
                if (providerType === 'xtream' && !this.vodCatsLoaded && !this.vodCatsLoading) {
                    this.loadVodCategories();
                }
            },
    
            closeVod(options) {
                if (!this.modalVod) return;
                if (this.systemKeyboardOpen) this.closeSystemKeyboard();
                this.closeVodPlayer();
                this.modalVod.classList.remove('active');
                this.isVodOpen = false;
                this.vodView = 'list';
                this.vodSeries = null;
                this.vodEpisodes = [];
                if (!(options && options.keepLiveSuspended)) {
                    this.resumeLivePlayback();
                }
            }
    });
})();
