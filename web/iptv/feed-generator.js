/**
 * Aquanet TV - Renderizador procedural do canvas da TV.
 */
class TVFeedGenerator {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: false });
        this.currentType = null;
        this.animationFrameId = null;
        this.frame = 0;
        this.videoSource = null;
        this.active = false;
        this.lastFrameTime = 0;
        this.lastRenderTime = 0;
        this.staticFps = 24;
        this.streamFps = 24;

        // Ruído pré-gerado: 8 frames em 320x240 reaproveitados a cada render.
        // Antes eram 76.800 pixels aleatórios por frame em tela cheia.
        this.noiseFrames = [];
        this.buildNoiseFrames();

        // Sprites do "Sem Sinal" com sombra suave renderizada uma única vez
        // (shadowBlur por frame é caro em TV Box).
        this.noSignalSprites = new Map();

        // No Signal alternating images (aquanet-nosignal-1.png & aquanet-nosignal-2.png)
        this.noSignalImg1 = new Image();
        this.noSignalImg2 = new Image();
        this.applyThemeAssets();

        // Bouncing state for No Signal (velocidade em pixels por segundo,
        // recalculada em resize() para manter o mesmo ritmo em qualquer tela).
        this.bounceBox = {
            x: 80, y: 60,
            vx: 90, vy: 72,
            w: 360, h: 266
        };

        this.resize();
        window.addEventListener('resize', () => this.resize());
        if (typeof ResizeObserver !== 'undefined') {
            try {
                new ResizeObserver(() => this.resize()).observe(this.canvas);
            } catch(e) {}
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.cancelLoop();
            } else if (this.active) {
                this.lastFrameTime = 0;
                this.start();
            }
        });
    }

    setVideoSource(video) {
        this.videoSource = video;
    }

    resize() {
        if (!this.canvas) return;
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        // Limita a resolução interna: em TVs 4K o canvas antes era redesenhado
        // em 3840x2160 a cada frame. 1280x720 já é mais que suficiente para
        // ruído/logo e reduz drasticamente o custo de CPU/GPU.
        const MAX_W = 1280;
        const MAX_H = 720;
        const scale = Math.min(1, MAX_W / rect.width, MAX_H / rect.height);
        const nextW = Math.max(1, Math.round(rect.width * scale));
        const nextH = Math.max(1, Math.round(rect.height * scale));

        if (this.canvas.width !== nextW) this.canvas.width = nextW;
        if (this.canvas.height !== nextH) this.canvas.height = nextH;

        // Ritmo do logo "Sem Sinal" proporcional à tela (sem parecer acelerado).
        this.bounceBox.vx = Math.max(40, Math.round(nextW * 0.07));
        this.bounceBox.vy = Math.max(30, Math.round(nextH * 0.10));
        if (this.noSignalSprites) this.noSignalSprites.clear();
    }

    setChannelType(type) {
        this.currentType = type;
        this.active = true;
        if (!this.animationFrameId) {
            this.lastFrameTime = 0;
            this.start();
        }
    }

    start() {
        if (this.animationFrameId || document.hidden) return;
        this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));
    }

    stop() {
        this.active = false;
        this.cancelLoop();
    }

    setActive(active) {
        if (active) {
            this.active = true;
            this.start();
        } else {
            this.stop();
        }
    }

    cancelLoop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }
}
