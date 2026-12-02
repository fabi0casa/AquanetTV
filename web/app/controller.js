/**
 * Aquanet TV - Classe principal do controlador.
 * O estado e os métodos são distribuídos pelos módulos de web/app/.
 */
(function () {
    'use strict';

    class RetroTVController {
        constructor() {
            this.store = window.AquanetStore;

            this.setupDomRefs();
            this.setupRuntimeState();
            this.setupStoredState();

            // Canal estático inicial (a TV liga no "SEM SINAL" até conectar um provedor)
            this.loadStaticChannel();

            this.applyTheme();
            this.applyVolumeToMedia();
            this.init();
        }
    }

    window.RetroTVController = RetroTVController;
})();
