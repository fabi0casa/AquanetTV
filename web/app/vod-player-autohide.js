/**
 * Aquanet TV - Controlador: auto-hide dos controles do player de VOD.
 */
(function () {
    'use strict';

    const HIDE_DELAY_MS = 3500;

    Object.assign(window.RetroTVController.prototype, {
        bindVodPlayerAutohide() {
            const screen = this.vodPlayerScreen;
            if (!screen || this.vodControlsBound) return;
            this.vodControlsBound = true;

            const reveal = () => this.showVodPlayerControls();
            ['pointermove', 'mousemove', 'pointerdown', 'touchstart'].forEach(evt => {
                screen.addEventListener(evt, reveal, { passive: true });
            });

            if (this.vodVideo) {
                this.vodVideo.addEventListener('play', reveal);
                this.vodVideo.addEventListener('pause', reveal);
            }
        },

        showVodPlayerControls() {
            if (!this.vodPlayerActive || !this.vodPlayerScreen) return;
            this.vodPlayerScreen.classList.remove('vod-controls-hidden');
            clearTimeout(this.vodControlsTimer);
            this.vodControlsTimer = setTimeout(() => this.hideVodPlayerControls(), HIDE_DELAY_MS);
        },

        hideVodPlayerControls() {
            if (!this.vodPlayerActive || !this.vodPlayerScreen) return;
            // Como no YouTube: pausado ou arrastando a barra, os controles ficam.
            if (this.vodVideo && this.vodVideo.paused) return;
            if (this.vodProgressDragging) return;
            this.vodPlayerScreen.classList.add('vod-controls-hidden');
        },

        clearVodPlayerControls() {
            clearTimeout(this.vodControlsTimer);
            this.vodControlsTimer = null;
            if (this.vodPlayerScreen) this.vodPlayerScreen.classList.remove('vod-controls-hidden');
        }
    });
})();
