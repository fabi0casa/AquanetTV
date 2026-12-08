/**
 * Aquanet TV - Navegação por controle remoto dentro da configuração.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        handleRemoteGateKey(key, code) {
            if (this.remoteGateMode === 'detecting') return this.handleRemoteGateDetectKey(key, code);
            if (this.remoteGateMode === 'manual-capture') return this.handleRemoteGateManualKey(key, code);
            return false;
        },

        remoteGateBack() {
            if (this.remoteGateMode === 'detecting') {
                this.cancelRemoteGateDetection();
            } else if (this.remoteGateMode === 'manual-capture') {
                this.cancelRemoteGateManual();
            } else if (this.remoteGateMode === 'manual') {
                this.remoteGateMode = 'catalog';
                this.remoteGateCapturing = false;
                this.renderRemoteGate();
                this.focusRemoteGate(0);
            } else if (this.remoteGateEntry === 'settings') {
                // Veio das Configurações: Voltar fecha sem aplicar nada.
                this.closeRemoteGate();
                if (this.isSettingsOpen) this.focusSettingsIndex();
            }
        },

        getRemoteGateFocusables() {
            const gate = document.getElementById('remote-gate');
            if (!gate) return [];
            return Array.from(gate.querySelectorAll('[data-gate-focus]')).filter(function (el) {
                return !el.disabled && el.offsetParent !== null;
            });
        },

        focusRemoteGate(index) {
            const list = this.getRemoteGateFocusables();
            if (!list.length) return;
            const total = list.length;
            const value = Number.isFinite(index) ? index : 0;
            const next = ((value % total) + total) % total;
            this.remoteGateFocusIndex = next;
            list.forEach((el, idx) => el.classList.toggle('remote-focused', idx === next));
            const el = list[next];
            if (el && typeof el.focus === 'function') el.focus();
            if (el && typeof el.scrollIntoView === 'function') {
                try { el.scrollIntoView({ block: 'nearest' }); } catch (e) {}
            }
        },

        moveRemoteGate(delta, vertical) {
            const list = this.getRemoteGateFocusables();
            if (!list.length) return;
            let index = this.remoteGateFocusIndex;
            if (!Number.isFinite(index) || index < 0 || index >= list.length) index = 0;
            let step = delta;
            if (vertical) {
                const current = list[index];
                const group = current && current.closest ? current.closest('[data-gate-cols]') : null;
                const cols = group ? Number(group.getAttribute('data-gate-cols')) || 1 : 1;
                step = delta * cols;
            }
            this.focusRemoteGate(index + step);
        },

        activateRemoteGate() {
            const list = this.getRemoteGateFocusables();
            const el = list[this.remoteGateFocusIndex];
            if (el && typeof el.click === 'function') el.click();
        }
    });
})();
