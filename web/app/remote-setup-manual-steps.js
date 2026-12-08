/**
 * Aquanet TV - Navegação do assistente manual (pular, voltar, cancelar).
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        skipRemoteGateManual() {
            const actions = this.remoteGateManualActions || [];
            this.remoteGateManualIndex += 1;
            if (this.remoteGateManualIndex >= actions.length) this.finishRemoteGateManual();
            else this.renderRemoteGateManual();
        },

        previousRemoteGateManual() {
            if (this.remoteGateManualIndex > 0) this.remoteGateManualIndex -= 1;
            this.renderRemoteGateManual();
        },

        cancelRemoteGateManual() {
            this.remoteGateCapturing = false;
            this.openRemoteGateManual();
        }
    });
})();
