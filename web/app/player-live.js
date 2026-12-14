/**
 * Aquanet TV - Controlador: canal ao vivo no elemento de vídeo.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        displayNoSignalContent() {
            if (!this.isPowerOn) return;
            if (this.channelLoadTimeout) {
                clearTimeout(this.channelLoadTimeout);
                this.channelLoadTimeout = null;
            }
            this.hideLoadingSpinner();
            this.stopVideoElement();
            this.currentMediaMode = 'canvas';
            this.tvCanvas.style.display = 'block';
            this.tvFeed.setChannelType('static');
            if (this.isGuideOpen && this.pipFeed) {
                this.pipFeed.setChannelType('static');
                this.pipFeed.setVideoSource(null);
                this.detachGuidePreview();
            }
            this.isChannelInNoSignalState = true;
        },

        playIPTVChannel(ch) {
            if (!this.customVideo) return;
            const streamUrl = ch.liveUrl || ch.streamUrl;
            if (!streamUrl) {
                this.displayNoSignalContent();
                return;
            }

            const token = this.currentTuneToken;
            this.showLoadingSpinner();
            this.stopHls();

            this.customVideo.volume = this.volume;
            this.customVideo.muted = this.isMuted;

            if (this.channelLoadTimeout) clearTimeout(this.channelLoadTimeout);
            this.channelLoadTimeout = setTimeout(() => {
                if (this.currentTuneToken !== token) return;
                this.displayNoSignalContent();
            }, 45000);

            const onPlaying = () => {
                if (this.currentTuneToken !== token) return;
                if (this.channelLoadTimeout) {
                    clearTimeout(this.channelLoadTimeout);
                    this.channelLoadTimeout = null;
                }
                this.hideLoadingSpinner();
                this.isChannelInNoSignalState = false;
                this.tvCanvas.style.display = 'none';
                this.customVideo.style.display = 'block';
                if (this.isGuideOpen && this.pipFeed) {
                    this.pipFeed.setChannelType('iptv');
                    this.pipFeed.setVideoSource(this.customVideo);
                    this.attachGuidePreview();
                }
            };

            this.customVideo.onplaying = onPlaying;
            this.customVideo.onwaiting = () => {
                if (this.currentTuneToken === token && !this.isChannelInNoSignalState) {
                    this.showLoadingSpinner();
                }
            };
            this.customVideo.onerror = () => {
                if (this.currentTuneToken !== token) return;
                this.displayNoSignalContent();
            };

            this.resolvePlayerSource(streamUrl)
                .then(sourceUrl => this.startLivePlayback(sourceUrl, true, token))
                .catch(() => this.startLivePlayback(streamUrl, true, token));
        }
    });
})();
