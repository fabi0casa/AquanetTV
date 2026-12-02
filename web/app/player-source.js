/**
 * Aquanet TV - Controlador: player-source.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            stopHls() {
                if (this.hls) {
                    try { this.hls.destroy(); } catch (e) {}
                    this.hls = null;
                }
                this.revokeBridgeManifest();
            },
    
            /**
             * Provedores Xtream costumam redirecionar o .m3u8 para um IP com token
             * (ex.: http://IP/auth/<token>) e alguns navegadores trocam esse redirect
             * para https, quebrando num certificado inválido. No APK, buscar a
             * playlist pela ponte nativa evita o bloqueio; os segmentos são
             * reescritos com URL absoluta para o player carregar direto.
             */
            rewriteManifestUris(text, base) {
                const absolute = (uri) => {
                    try { return new URL(uri, base).href; } catch (e) { return uri; }
                };
                return String(text).split(/\r?\n/).map(line => {
                    const trimmed = line.trim();
                    if (!trimmed) return line;
                    if (trimmed.startsWith('#')) {
                        return line.replace(/URI="([^"]+)"/g, (match, uri) => `URI="${absolute(uri)}"`);
                    }
                    return absolute(trimmed);
                }).join('\n');
            },
    
            async resolvePlayerSource(streamUrl) {
                const bridge = window.AquanetHttp;
                if (!bridge || typeof bridge.isNativeAvailable !== 'function' || !bridge.isNativeAvailable()) return streamUrl;
                if (!/\.m3u8(\?|$)/i.test(streamUrl)) return streamUrl;
    
                const criarManifestBlob = (text, base) => {
                    const manifest = this.rewriteManifestUris(text, base);
                    this.revokeBridgeManifest();
                    this.bridgeManifestUrl = URL.createObjectURL(new Blob([manifest], { type: 'application/vnd.apple.mpegurl' }));
                    return this.bridgeManifestUrl;
                };
    
                try {
                    const res = await bridge.request(streamUrl, { timeout: 12000 });
                    const body = res && typeof res.text === 'string' ? res.text : '';
                    if (res && res.ok && /^#EXTM3U/i.test(body.trim())) {
                        return criarManifestBlob(body, res.url || streamUrl);
                    }
                } catch (e) {
                    console.warn('[Player] Ponte nativa não leu a playlist HLS:', e && e.message);
                }
    
                // Fallback para WebViews que conseguem buscar o manifest direto,
                // mesmo quando a ponte nativa falha por causa do certificado do
                // servidor de stream.
                try {
                    const res = await fetch(streamUrl, { redirect: 'follow' });
                    const body = await res.text();
                    if (res.ok && /^#EXTM3U/i.test(body.trim())) {
                        return criarManifestBlob(body, res.url || streamUrl);
                    }
                } catch (e) {
                    console.warn('[Player] Fallback direto não leu a playlist HLS:', e && e.message);
                }
    
                return streamUrl;
            },
    
            revokeBridgeManifest() {
                if (!this.bridgeManifestUrl) return;
                try { URL.revokeObjectURL(this.bridgeManifestUrl); } catch (e) {}
                this.bridgeManifestUrl = null;
            },
    
            /**
             * Alguns provedores redirecionam o .m3u8 para um IP literal em HTTPS com
             * certificado autoassinado. Navegadores/WebViews que não aceitam esse
             * certificado falham no manifest. Como o mesmo servidor costuma atender
             * em HTTP, essa é a URL de nova tentativa (uma única vez).
             */
            httpFallbackUrl(url) {
                if (!url || !/^https:\/\//i.test(url)) return null;
                try {
                    const parsed = new URL(url);
                    const host = parsed.hostname.replace(/^\[|\]$/g, '');
                    const ehIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':');
                    if (!ehIp) return null;
                    parsed.protocol = 'http:';
                    return parsed.toString();
                } catch (e) {
                    return null;
                }
            },
    
            stopVideoElement() {
                this.stopHls();
                if (!this.customVideo) return;
                this.customVideo.onplaying = null;
                this.customVideo.onerror = null;
                this.customVideo.onwaiting = null;
                this.customVideo.onended = null;
                try {
                    this.customVideo.pause();
                    this.customVideo.removeAttribute('src');
                    this.customVideo.load();
                } catch (e) {}
                this.customVideo.style.display = 'none';
            }
    });
})();
