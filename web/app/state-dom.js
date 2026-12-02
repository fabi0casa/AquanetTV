/**
 * Aquanet TV - Inicialização de estado do controlador.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        setupDomRefs() {
            // Elementos principais
            this.tvCanvas = document.getElementById('tv-canvas');
            this.pipCanvas = document.getElementById('pip-canvas');
            this.customVideo = document.getElementById('custom-video');
            this.crtLayer = document.getElementById('crt-layer');
            this.vhsLayer = document.getElementById('vhs-layer');
            this.retro60Layer = document.getElementById('retro60-layer');
            this.channelBanner = document.getElementById('channel-banner');
            this.epgGuide = document.getElementById('epg-guide');
            this.miniGuide = document.getElementById('mini-guide');
            this.osdDial = document.getElementById('osd-channel-entry');
            this.osdDialDigits = document.getElementById('osd-input-digits');
            this.osdVolumeBox = document.getElementById('osd-volume-box');
            this.volBarFill = document.getElementById('vol-bar-fill');
            this.volText = document.getElementById('vol-text');
            this.volIcon = document.getElementById('vol-icon');
            this.channelLoadingSpinner = document.getElementById('channel-loading-spinner');
            this.modalLogin = document.getElementById('modal-login');
            this.modalPlaylist = document.getElementById('modal-playlist');
            this.modalVod = document.getElementById('modal-vod');
            this.modalSettings = document.getElementById('modal-settings');
            this.reminderPopup = document.getElementById('reminder-popup');
            this.vodPlayerScreen = document.getElementById('vod-player-screen');
            this.vodVideo = document.getElementById('vod-video');
            this.vodPlayerTitle = document.getElementById('vod-player-title');
        }
    });
})();
