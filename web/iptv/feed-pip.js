/**
 * Aquanet TV - Renderização do PiP ao vivo.
 */
Object.assign(TVFeedGenerator.prototype, {
    // Fundo/reflexo/vinheta são iguais em todo frame. Renderizar uma vez em um
    // canvas fora de tela evita criar três gradientes por frame durante o guia.
    getPipBackdrop(w, h) {
        const key = w + 'x' + h;
        if (this._pipBackdrop && this._pipBackdropKey === key) return this._pipBackdrop;

        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const ctx = off.getContext('2d', { alpha: false });

        // Fundo de tela LCD desligada
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#202328');
        grad.addColorStop(0.35, '#111317');
        grad.addColorStop(0.75, '#090b0e');
        grad.addColorStop(1, '#050607');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Reflexo suave do vidro
        const reflection = ctx.createLinearGradient(0, 0, w * 0.8, h);
        reflection.addColorStop(0, 'rgba(255,255,255,0.055)');
        reflection.addColorStop(0.35, 'rgba(255,255,255,0.012)');
        reflection.addColorStop(0.7, 'rgba(255,255,255,0)');
        reflection.addColorStop(1, 'rgba(255,255,255,0.025)');
        ctx.fillStyle = reflection;
        ctx.fillRect(0, 0, w, h);

        // Vinheta nas bordas
        const cx = w / 2;
        const cy = h / 2;
        const vignette = ctx.createRadialGradient(
            cx, cy, Math.min(w, h) * 0.15,
            cx, cy, Math.max(w, h) * 0.75
        );
        vignette.addColorStop(0, 'rgba(0,0,0,0)');
        vignette.addColorStop(1, 'rgba(0,0,0,0.48)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, w, h);

        this._pipBackdrop = off;
        this._pipBackdropKey = key;
        return off;
    },

    renderStreamPIP(ctx, w, h) {
        ctx.drawImage(this.getPipBackdrop(w, h), 0, 0);

        const cx = w / 2;
        const cy = h / 2;

        // Suavização da imagem
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Logo centralizada, discretamente iluminada
        const logo = streamPipLogo;

        if (logo.complete && logo.naturalWidth > 0) {
            const maxSize = Math.min(w, h) * 0.32;

            const ratio = Math.min(
                maxSize / logo.naturalWidth,
                maxSize / logo.naturalHeight
            );

            const logoW = logo.naturalWidth * ratio;
            const logoH = logo.naturalHeight * ratio;

            ctx.save();
            ctx.globalAlpha = 0.78;

            ctx.drawImage(
                logo,
                cx - logoW / 2,
                cy - logoH / 2,
                logoW,
                logoH
            );

            ctx.restore();
        }
    },
});
