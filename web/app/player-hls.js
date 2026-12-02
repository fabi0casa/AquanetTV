/**
 * Aquanet TV - Controlador: reprodução HLS com fallback HTTP.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        startLivePlayback(sourceUrl, permitirFallback = true, token = this.currentTuneToken) {
            if (this.currentTuneToken !== token) return;

            if (window.Hls && window.Hls.isSupported()) {
                this.hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 60,
                    manifestLoadingTimeOut: 9000,
                    levelLoadingTimeOut: 9000,
                    fragLoadingTimeOut: 12000
                });
                this.hls.loadSource(sourceUrl);
                this.hls.attachMedia(this.customVideo);
                this.hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
                    if (this.currentTuneToken !== token) return;
                    this.customVideo.play().catch(() => {});
                });
                this.hls.on(window.Hls.Events.ERROR, (event, data) => {
                    if (this.currentTuneToken !== token) return;
                    if (!data || !data.fatal) return;
                    console.warn('[Player] Falha no HLS:', data.type, data.details);

                    // Fallback para APK/IPK e navegadores que não aceitam o
                    // certificado autoassinado do servidor de stream.
                    if (permitirFallback && data.details === window.Hls.ErrorDetails.MANIFEST_LOAD_ERROR) {
                        const retryUrl = this.httpFallbackUrl(data.url || '');
                        if (retryUrl) {
                            let origem = 'servidor do provedor';
                            try { origem = new URL(retryUrl).origin; } catch (e) {}
                            console.warn('[Player] Nova tentativa em HTTP:', origem);
                            this.stopHls();
                            this.startLivePlayback(retryUrl, false, token);
                            return;
                        }
                    }

                    if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                        try { this.hls.recoverMediaError(); } catch (e) { this.displayNoSignalContent(); }
                    } else {
                        this.displayNoSignalContent();
                    }
                });
                return;
            }

            // Player nativo (LG webOS, Safari): não há hls.js, então o
            // próprio navegador carrega a playlist. Se o servidor só
            // responder em HTTP e o navegador recusar o certificado,
            // refaz a reprodução em HTTP uma única vez.
            this.startNativePlayback(sourceUrl, permitirFallback, token);
        },

        startNativePlayback(url, podeFallback, token) {
            if (this.currentTuneToken !== token) return;
            this.customVideo.onerror = () => {
                if (this.currentTuneToken !== token) return;
                if (podeFallback) {
                    const retryUrl = this.httpFallbackUrl(url);
                    if (retryUrl) {
                        let origem = 'servidor do provedor';
                        try { origem = new URL(retryUrl).origin; } catch (e) {}
                        console.warn('[Player] Nova tentativa em HTTP (player nativo):', origem);
                        try {
                            this.customVideo.pause();
                            this.customVideo.removeAttribute('src');
                            this.customVideo.load();
                        } catch (e) {}
                        this.startNativePlayback(retryUrl, false, token);
                        return;
                    }
                }
                this.displayNoSignalContent();
            };
            this.customVideo.src = url;
            this.customVideo.play().catch(() => {});
        }
    });
})();
