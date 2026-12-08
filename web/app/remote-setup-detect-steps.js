/**
 * Aquanet TV - Navegação dos testes de detecção (pular, cancelar).
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        skipRemoteGateProbe() {
            this.remoteGateProbeIndex += 1;
            this.renderRemoteGateProbe();
        },

        cancelRemoteGateDetection() {
            this.remoteGateCapturing = false;
            this.remoteGateMode = 'catalog';
            this.remoteGateProbeIndex = 0;
            this.renderRemoteGate();
            this.showRemoteGateIdleStatus();
            this.focusRemoteGate(0);
        }
    });
})();
