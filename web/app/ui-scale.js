/**
 * Aquanet TV - Escala proporcional da interface.
 * A interface é desenhada num palco de 1280x720 (styles/aquanet/ui-scale.css) e
 * este módulo calcula o tamanho dos componentes a partir da tela:
 *   - 1280x720 (TV pequena) fica no tamanho base (1);
 *   - telas menores (celular) encolhem junto, com piso de legibilidade;
 *   - telas maiores (1080p, 4K) crescem de forma suave, sem exagero no guia.
 * O ajuste manual do usuário entra por cima do automático (--ui-scale).
 */
(function () {
    'use strict';

    const BASE_WIDTH = 1280;
    const BASE_HEIGHT = 720;
    // Abaixo de 1 o componente acompanha a tela; acima, cresce só 40% do
    // excedente (1080p fica ~1,2x em vez de 1,5x).
    const GROWTH = 0.4;
    const MIN_SCALE = 0.55;
    const MAX_SCALE = 2.2;

    const DEFAULT_ZOOM = 1;
    const MIN_ZOOM = 0.8;
    const MAX_ZOOM = 1.3;
    const ZOOM_STEP = 0.05;

    function clampZoom(value) {
        if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_ZOOM;
        const stepped = Math.round(value / ZOOM_STEP) * ZOOM_STEP;
        return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(stepped * 100) / 100));
    }

    function readStoredZoom() {
        try {
            const store = window.AquanetStore;
            if (!store || typeof store.getSettings !== 'function') return DEFAULT_ZOOM;
            return clampZoom(store.getSettings().uiZoom);
        } catch (e) {
            return DEFAULT_ZOOM;
        }
    }

    let userZoom = readStoredZoom();

    function autoScale() {
        const width = document.documentElement.clientWidth || window.innerWidth || 0;
        const height = document.documentElement.clientHeight || window.innerHeight || 0;
        if (!width || !height) return 1;

        const fit = Math.min(width / BASE_WIDTH, height / BASE_HEIGHT);
        const scale = fit > 1 ? 1 + (fit - 1) * GROWTH : fit;
        return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
    }

    function applyUiScale() {
        // Três casas bastam e evitam reflow desnecessário a cada pixel de resize.
        const scale = Math.round(autoScale() * userZoom * 1000) / 1000;
        document.documentElement.style.setProperty('--ui-scale', String(scale));
    }

    applyUiScale();
    window.addEventListener('resize', applyUiScale);
    window.addEventListener('orientationchange', applyUiScale);

    window.AquanetUiScale = {
        apply: applyUiScale,
        getZoom() {
            return userZoom;
        },
        percent() {
            return Math.round(userZoom * 100);
        },
        setZoom(value) {
            userZoom = clampZoom(Number(value));
            applyUiScale();
            try {
                window.AquanetStore.saveSettings({ uiZoom: userZoom });
            } catch (e) {}
            return userZoom;
        },
        step(delta) {
            return this.setZoom(userZoom + (delta || 1) * ZOOM_STEP);
        },
        reset() {
            return this.setZoom(DEFAULT_ZOOM);
        }
    };
})();
