/**
 * Aquanet TV - Controlador: player-screen.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            setActiveScreen(name) {
                this.activeScreen = name || 'tv';
                document.body.setAttribute('data-screen', this.activeScreen);
            },
    
            suspendLivePlayback() {
                if (this.liveSuspended) return;
                this.liveSuspended = true;
                this.currentTuneToken = (this.currentTuneToken || 0) + 1;
                if (this.channelLoadTimeout) {
                    clearTimeout(this.channelLoadTimeout);
                    this.channelLoadTimeout = null;
                }
                this.stopVideoElement();
                if (this.tvFeed) {
                    if (typeof this.tvFeed.stop === 'function') this.tvFeed.stop();
                    else this.tvFeed.setActive(false);
                }
                if (this.pipFeed) {
                    if (typeof this.pipFeed.stop === 'function') this.pipFeed.stop();
                    else this.pipFeed.setActive(false);
                }
                this.hideLoadingSpinner();
                this.hideBanner();
                if (this.tvCanvas) this.tvCanvas.style.display = 'none';
            },
    
            resumeLivePlayback() {
                if (!this.liveSuspended) return;
                this.liveSuspended = false;
                this.setActiveScreen('tv');
                this.tuneChannelByIndex(this.currentChannelIndex, true);
            },
    
            stopVodHls() {
                if (this.vodHls) {
                    try { this.vodHls.destroy(); } catch (e) {}
                    this.vodHls = null;
                }
            },
    
            stopVodVideo() {
                this.stopVodHls();
                if (!this.vodVideo) return;
                this.vodVideo.onplaying = null;
                this.vodVideo.onerror = null;
                this.vodVideo.onended = null;
                try {
                    this.vodVideo.pause();
                    this.vodVideo.removeAttribute('src');
                    this.vodVideo.load();
                } catch (e) {}
            }
    });
})();
