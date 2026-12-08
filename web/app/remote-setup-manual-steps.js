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
            // Durante a captura, cancelar volta ao Padrão/Simplificado.
            if (this.remoteGateMode === 'manual-capture') {
                this.openRemoteGateManual();
                return;
            }
            // Já na pergunta de modo, cancelar fecha a configuração e volta
            // para a lista de modelos.
            this.remoteGateMode = 'catalog';
            this.renderRemoteGate();
            this.focusRemoteGate(0);
        }
    });
})();
