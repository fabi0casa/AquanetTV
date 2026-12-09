/**
 * Aquanet TV - Renderização do canal sem sinal.
 */
Object.assign(TVFeedGenerator.prototype, {
    renderStatic(ctx, w, h, dt = 0.05) {
        if (this.noiseFrames.length) {
            const noise = this.noiseFrames[(Math.random() * this.noiseFrames.length) | 0];
            ctx.drawImage(noise, 0, 0, w, h);
        }

        const now = Date.now();

        if (Math.random() > 0.85) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
            ctx.fillRect(0, Math.random() * h, w, Math.random() * 20 + 5);
        }

        const isFrame1 = (Math.floor(now / 1000) % 2 === 0);
        let currentImg = isFrame1 ? this.noSignalImg1 : this.noSignalImg2;
        if (!currentImg || !currentImg.complete || currentImg.naturalWidth === 0) {
            currentImg = (currentImg === this.noSignalImg1) ? this.noSignalImg2 : this.noSignalImg1;
        }

        if (currentImg && currentImg.complete && currentImg.naturalWidth > 0) {
            const aspect = currentImg.naturalHeight / currentImg.naturalWidth;
            let targetW = Math.min(360, w * 0.55);
            let targetH = targetW * aspect;

            if (targetH > h * 0.6) {
                targetH = h * 0.6;
                targetW = targetH / aspect;
            }

            this.bounceBox.w = targetW;
            this.bounceBox.h = targetH;
            // Movimento independente do FPS: a velocidade é por segundo.
            this.bounceBox.x += this.bounceBox.vx * dt;
            this.bounceBox.y += this.bounceBox.vy * dt;

            if (this.bounceBox.x <= 15) {
                this.bounceBox.x = 15;
                this.bounceBox.vx = Math.abs(this.bounceBox.vx);
            } else if (this.bounceBox.x + this.bounceBox.w >= w - 15) {
                this.bounceBox.x = w - 15 - this.bounceBox.w;
                this.bounceBox.vx = -Math.abs(this.bounceBox.vx);
            }

            if (this.bounceBox.y <= 15) {
                this.bounceBox.y = 15;
                this.bounceBox.vy = Math.abs(this.bounceBox.vy);
            } else if (this.bounceBox.y + this.bounceBox.h >= h - 15) {
                this.bounceBox.y = h - 15 - this.bounceBox.h;
                this.bounceBox.vy = -Math.abs(this.bounceBox.vy);
            }

            // Sombra suave pré-renderizada no sprite: visual antigo com custo fixo.
            const sprite = this.getNoSignalSprite(currentImg, this.bounceBox.w, this.bounceBox.h);
            if (sprite) {
                ctx.drawImage(sprite.canvas, this.bounceBox.x - sprite.pad, this.bounceBox.y - sprite.pad);
            } else {
                ctx.drawImage(currentImg, this.bounceBox.x, this.bounceBox.y, this.bounceBox.w, this.bounceBox.h);
            }
        }
    },

    getNoSignalSprite(img, w, h) {
        if (!img || !w || !h) return null;
        const key = `${img === this.noSignalImg1 ? '1' : '2'}:${Math.round(w)}x${Math.round(h)}`;
        const cached = this.noSignalSprites.get(key);
        if (cached) return cached;

        const pad = 24;
        const sprite = document.createElement('canvas');
        sprite.width = Math.ceil(w + pad * 2);
        sprite.height = Math.ceil(h + pad * 2);
        const sctx = sprite.getContext('2d');
        sctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
        sctx.shadowBlur = 16;
        sctx.shadowOffsetX = 4;
        sctx.shadowOffsetY = 6;
        sctx.drawImage(img, pad, pad, w, h);

        const entry = { canvas: sprite, pad };
        this.noSignalSprites.set(key, entry);
        return entry;
    },
});
