/**
 * Aquanet TV - Tamanho da interface: tela de primeiro acesso e aba Reprodução.
 * O ajuste automático continua valendo; este fator entra por cima dele.
 */
(function () {
    'use strict';

    function uiScale() {
        return window.AquanetUiScale;
    }

    Object.assign(window.RetroTVController.prototype, {
        openZoomGate() {
            const gate = document.getElementById('zoom-gate');
            if (!gate) return;
            this.isZoomGateOpen = true;
            if (window.AquanetI18n) window.AquanetI18n.apply(gate);
            this.renderZoomValue();
            gate.classList.remove('hidden');
            this.zoomGateIndex = 0;
            this.focusZoomGate(0);
        },

        closeZoomGate() {
            const gate = document.getElementById('zoom-gate');
            if (gate) gate.classList.add('hidden');
            this.isZoomGateOpen = false;
        },

        applyZoomAction(action) {
            const api = uiScale();
            if (!api) return;
            if (action === 'decrease') api.step(-1);
            else if (action === 'increase') api.step(1);
            else if (action === 'reset') api.reset();
            else return;
            this.renderZoomValue();
        },

        renderZoomValue() {
            const api = uiScale();
            const label = api ? api.percent() + '%' : '';
            const gateValue = document.getElementById('zoom-gate-value');
            if (gateValue) gateValue.textContent = label;
            const settingsValue = document.getElementById('settings-zoom-value');
            if (settingsValue) settingsValue.textContent = label;
        },

        confirmZoomGate() {
            this.store.saveSettings({ uiZoomDone: true });
            this.closeZoomGate();
            if (this.remoteProfileState && !this.remoteProfileState.setupDone) {
                this.openRemoteGate();
                return;
            }
            this.initGenericIPTV();
        },

        getZoomGateButtons() {
            return Array.from(document.querySelectorAll('#zoom-gate [data-zoom-action]'));
        },

        focusZoomGate(index) {
            const buttons = this.getZoomGateButtons();
            if (!buttons.length) return;
            const total = buttons.length;
            this.zoomGateIndex = ((index % total) + total) % total;
            buttons.forEach((btn, i) => {
                btn.classList.toggle('remote-focused', i === this.zoomGateIndex);
                if (i === this.zoomGateIndex && typeof btn.focus === 'function') btn.focus();
            });
        },

        moveZoomGate(delta) {
            const current = typeof this.zoomGateIndex === 'number' ? this.zoomGateIndex : 0;
            this.focusZoomGate(current + delta);
        },

        activateZoomGate() {
            const buttons = this.getZoomGateButtons();
            const btn = buttons[this.zoomGateIndex || 0];
            if (!btn) return;
            const action = btn.getAttribute('data-zoom-action');
            if (action === 'continue') this.confirmZoomGate();
            else this.applyZoomAction(action);
        }
    });
})();
