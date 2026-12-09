/**
 * Aquanet TV - Escala proporcional da interface.
 * A interface é desenhada num palco de 1280x720 (styles/aquanet/ui-scale.css) e
 * este módulo calcula o tamanho dos componentes a partir da tela:
 *   - 1280x720 (TV pequena) fica no tamanho base (1);
 *   - telas menores (celular) encolhem junto, com piso de legibilidade;
 *   - telas maiores (1080p, 4K) crescem de forma suave, sem exagero no guia.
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

    function currentScale() {
        const width = document.documentElement.clientWidth || window.innerWidth || 0;
        const height = document.documentElement.clientHeight || window.innerHeight || 0;
        if (!width || !height) return 1;

        const fit = Math.min(width / BASE_WIDTH, height / BASE_HEIGHT);
        const scale = fit > 1 ? 1 + (fit - 1) * GROWTH : fit;
        return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
    }

    function applyUiScale() {
        // Três casas bastam e evitam reflow desnecessário a cada pixel de resize.
        const scale = Math.round(currentScale() * 1000) / 1000;
        document.documentElement.style.setProperty('--ui-scale', String(scale));
    }

    applyUiScale();
    window.addEventListener('resize', applyUiScale);
    window.addEventListener('orientationchange', applyUiScale);
})();
