/**
 * Aquanet TV - Loop de animação do canvas.
 */
Object.assign(TVFeedGenerator.prototype, {
    loop(timestamp) {
        this.animationFrameId = null;
        if (!this.active || document.hidden) return;

        const isStream = this.currentType === 'custom' || this.currentType === 'stream' ||
            this.currentType === 'hls' || this.currentType === 'iptv';
        const fps = isStream ? this.streamFps : this.staticFps;
        const interval = 1000 / fps;
        const now = typeof timestamp === 'number' ? timestamp : performance.now();

        if (now - this.lastFrameTime >= interval) {
            const previousRender = this.lastRenderTime || (now - interval);
            const dt = Math.min(0.25, Math.max(0.001, (now - previousRender) / 1000));
            this.lastFrameTime = now;
            this.lastRenderTime = now;
            this.frame++;

            const width = this.canvas.width || 640;
            const height = this.canvas.height || 480;
            const ctx = this.ctx;

            if (isStream) {
                if (this.videoSource && this.videoSource.readyState >= 2 && !this.videoSource.paused) {
                    try {
                        ctx.drawImage(this.videoSource, 0, 0, width, height);
                    } catch(e) {
                        this.renderStreamPIP(ctx, width, height);
                    }
                } else {
                    this.renderStreamPIP(ctx, width, height);
                }
            } else {
                this.renderStatic(ctx, width, height, dt);
            }
        }

        this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));
    },
});
