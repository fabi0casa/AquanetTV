/**
 * Aquanet TV - Escala proporcional da interface.
 * A interface é desenhada num palco de 1280x720 (styles/aquanet/ui-scale.css) e
 * este módulo calcula o fator que preenche a tela atual: no celular tudo fica
 * mais denso, na TV tudo fica maior, sem uma versão específica para cada um.
 */
(function () {
    'use strict';

    const BASE_WIDTH = 1280;
    const BASE_HEIGHT = 720;
    const MIN_SCALE = 0.7;
    const MAX_SCALE = 2;

    function currentScale() {
        const width = document.documentElement.clientWidth || window.innerWidth || 0;
        const height = document.documentElement.clientHeight || window.innerHeight || 0;
        if (!width || !height) return 1;

        const fit = Math.min(width / BASE_WIDTH, height / BASE_HEIGHT);
        return Math.min(MAX_SCALE, Math.max(MIN_SCALE, fit));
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
