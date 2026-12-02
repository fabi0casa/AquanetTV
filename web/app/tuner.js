/**
 * Aquanet TV - Controlador: tuner.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            saveLastChannel() {
                if (!this.providerReady) return;
                const ch = this.channels[this.currentChannelIndex];
                if (!ch || ch.number === 0) return;
                this.store.saveSettings({
                    lastChannelKey: ch.key,
                    lastChannelName: ch.name
                });
            },
    
            tuneChannelByIndex(index, play = true) {
                if (!this.isPowerOn) return;
                if (!this.channels.length) return;
    
                if (index < 0) index = this.channels.length - 1;
                if (index >= this.channels.length) index = 0;
    
                this.prevChannelIndex = this.currentChannelIndex;
                this.currentChannelIndex = index;
                this.bannerChannelKey = this.channels[index] ? this.channels[index].key : null;
    
                const ch = this.channels[index];
                if (!ch) return;
    
                this.currentTuneToken = (this.currentTuneToken || 0) + 1;
                if (this.channelLoadTimeout) {
                    clearTimeout(this.channelLoadTimeout);
                    this.channelLoadTimeout = null;
                }
                this.isChannelInNoSignalState = false;
    
                if (ch.type === 'static' || ch.number === 0) {
                    this.hideLoadingSpinner();
                    this.stopVideoElement();
                    this.currentMediaMode = 'canvas';
                    this.tvCanvas.style.display = 'block';
                    this.tvFeed.setChannelType('static');
                    if (this.isGuideOpen && this.pipFeed) {
                        this.pipFeed.setChannelType('static');
                        this.pipFeed.setVideoSource(null);
                    }
                } else if (ch.streamUrl || ch.liveUrl) {
                    this.currentMediaMode = 'tv';
                    this.tvCanvas.style.display = 'none';
                    // Não desenha vídeo em canvas escondido: economiza CPU no TV Box.
                    this.tvFeed.stop();
                    this.playIPTVChannel(ch);
                    if (this.isGuideOpen && this.pipFeed) {
                        this.pipFeed.setChannelType('iptv');
                        this.pipFeed.setVideoSource(this.customVideo);
                    }
                } else {
                    this.hideLoadingSpinner();
                    this.displayNoSignalContent();
                }
    
                this.saveLastChannel();
                this.updateBannerForChannel(ch);
    
                if (!this.isGuideOpen) {
                    this.showBanner(4500);
                }
    
                if (this.isMiniGuideOpen) {
                    const idx = this.getVisibleChannels().indexOf(ch);
                    if (idx !== -1) this.miniGuideSelectedIndex = idx;
                    this.updateMiniGuideHighlight();
                }
    
                if (this.isGuideOpen) {
                    const visible = this.getVisibleChannels();
                    const idx = visible.indexOf(ch);
                    if (idx !== -1) {
                        this.guideSelectedIndex = idx;
                        this.guideSelectedSlotIndex = 0;
                    }
                    this.updateEPGSelection();
                }
            }
    });
})();
