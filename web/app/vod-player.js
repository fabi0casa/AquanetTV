/**
 * Aquanet TV - Controlador: vod-player.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            openVodPlayer(url, title, meta) {
                if (!this.vodVideo || !url) return;
                this.vodPlaying = true;
                this.vodPlayingMeta = meta || null;
                this.vodWatchSavedAt = 0;
                this.vodReturnIndex = this.currentChannelIndex;
                this.currentMediaMode = 'vod';
                this.vodPlayerActive = true;
                this.setActiveScreen('vod');
                if (this.vodPlayerScreen) this.vodPlayerScreen.classList.add('active');
                if (this.vodPlayerTitle) this.vodPlayerTitle.innerText = title || t('vod.player.playing');
                this.vodVideo.volume = this.volume;
                this.vodVideo.muted = this.isMuted;
                this.vodVideo.style.display = 'block';
                this.stopVodHls();
                this.resetVodProgress();
    
                this.vodVideo.onplaying = () => {
                    this.updateVodPlayerControls();
                };
                this.vodVideo.onerror = () => {
                    const status = document.getElementById('vod-status');
                    if (status) status.innerText = t('common.videoError');
                    this.closeVodPlayer();
                };
                this.vodVideo.onended = () => {
                    this.handleVodEnded();
                };
                this.vodVideo.onloadedmetadata = () => {
                    this.resumeVodPosition();
                };
    
                if (url.indexOf('.m3u8') !== -1 && window.Hls && window.Hls.isSupported()) {
                    this.vodHls = new window.Hls({ enableWorker: true });
                    this.vodHls.loadSource(url);
                    this.vodHls.attachMedia(this.vodVideo);
                    this.vodHls.on(window.Hls.Events.MANIFEST_PARSED, () => {
                        this.vodVideo.play().catch(() => {});
                    });
                    this.vodHls.on(window.Hls.Events.ERROR, (event, data) => {
                        if (data && data.fatal) {
                            const status = document.getElementById('vod-status');
                            if (status) status.innerText = t('common.videoError');
                            this.closeVodPlayer();
                        }
                    });
                } else {
                    this.vodVideo.src = url;
                    this.vodVideo.play().catch(() => {});
                }
    
                this.updateVodPlayerControls();
                this.showVodPlayerControls();
            },
    
            closeVodPlayer() {
                this.saveVodWatchNow();
                this.hideVodNextOverlay();
                this.stopVodVideo();
                this.clearVodPlayerControls();
                this.vodPlaying = false;
                this.vodPlayerActive = false;
                this.vodPlayingMeta = null;
                this.resetVodProgress();
                if (this.vodPlayerScreen) this.vodPlayerScreen.classList.remove('active');
                this.setActiveScreen('vod');
                if (this.isVodOpen && (this.vodView === 'episodes' || this.isVodContinueCategory())) {
                    this.renderVod();
                } else {
                    this.updateVodFocus();
                }
            },
    
            toggleVodPlayback() {
                if (!this.vodVideo) return;
                if (this.vodVideo.paused) {
                    this.vodVideo.play().catch(() => {});
                } else {
                    this.vodVideo.pause();
                }
                this.updateVodPlayerControls();
                this.showVodPlayerControls();
            },
    
            seekVod(delta) {
                if (!this.vodVideo) return;
                try {
                    this.vodVideo.currentTime = Math.max(0, this.vodVideo.currentTime + delta);
                } catch (e) {}
                this.showVodPlayerControls();
            },
    
            updateVodPlayerControls() {
                const icon = document.getElementById('vod-player-play-icon');
                const label = document.getElementById('vod-player-play-label');
                const paused = !this.vodVideo || this.vodVideo.paused;
                if (icon) {
                    const use = icon.querySelector('use');
                    if (use) use.setAttribute('href', paused ? '#icon-play' : '#icon-pause');
                }
                if (label) label.innerText = paused ? t('vod.player.play') : t('vod.player.pause');
            },
    
            togglePlayback() {
                if (this.vodPlayerActive) {
                    this.toggleVodPlayback();
                    return;
                }
                this.toggleBanner();
            }
    });
})();
