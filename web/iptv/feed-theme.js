/**
 * Aquanet TV - Assets do "Sem Sinal" e ruído pré-gerado.
 */
Object.assign(TVFeedGenerator.prototype, {
    /**
     * Carrega os logos de "Sem Sinal" do tema ativo: com theme-dorfic no
     * <html> usa web/icons/dorfic, senão o conjunto original em web/icons.
     */
    applyThemeAssets() {
        const themed = typeof document !== 'undefined' && document.documentElement &&
            document.documentElement.classList.contains('theme-dorfic');
        const prefix = themed ? 'dorfic/' : '';
        const icons = (typeof window !== 'undefined' && window.__AQUANET_ICONS) || {};
        const pick = (name) => {
            const key = prefix + name;
            return icons[key] ? icons[key] : 'icons/' + key;
        };
        if (!this.noSignalImg1) this.noSignalImg1 = new Image();
        if (!this.noSignalImg2) this.noSignalImg2 = new Image();
        const src1 = pick('aquanet-nosignal-1.png');
        const src2 = pick('aquanet-nosignal-2.png');
        if (this.noSignalImg1.getAttribute('src') !== src1) this.noSignalImg1.src = src1;
        if (this.noSignalImg2.getAttribute('src') !== src2) this.noSignalImg2.src = src2;
    },

    buildNoiseFrames() {
        const w = 320;
        const h = 240;
        for (let f = 0; f < 8; f++) {
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const cctx = c.getContext('2d');
            const img = cctx.createImageData(w, h);
            const buf = new Uint32Array(img.data.buffer);
            for (let i = 0; i < buf.length; i++) {
                const val = (Math.random() * 255) | 0;
                buf[i] = (0xFF000000 | (val << 16) | (val << 8) | val) >>> 0;
            }
            cctx.putImageData(img, 0, 0);
            this.noiseFrames.push(c);
        }
    },
});
