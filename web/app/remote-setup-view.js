/**
 * Aquanet TV - Renderização da tela de configuração do controle.
 */
(function () {
    'use strict';

    function t(key, vars) {
        return window.AquanetI18n.t(key, vars);
    }

    Object.assign(window.RetroTVController.prototype, {
        showRemoteGateIdleStatus() {
            const api = window.AquanetRemoteProfiles;
            const keymap = api && this.remoteGateSuggestedKeymap ? api.KEYMAPS[this.remoteGateSuggestedKeymap] : null;
            this.setRemoteGateStatus(keymap
                ? t('remote.gate.detect.suggested', { name: t(keymap.labelKey) })
                : t('remote.gate.detect.idle'));
        },

        setRemoteGateStatus(text) {
            const el = document.getElementById('remote-gate-detect-status');
            if (el) el.innerText = text || '';
        },

        renderRemoteGate() {
            const catalogView = document.getElementById('remote-gate-catalog-view');
            const manualView = document.getElementById('remote-gate-manual-view');
            const manual = this.remoteGateMode === 'manual' || this.remoteGateMode === 'manual-capture';

            if (catalogView) catalogView.classList.toggle('hidden', manual);
            if (manualView) manualView.classList.toggle('hidden', !manual);

            const detecting = this.remoteGateMode === 'detecting';
            const entryBadge = document.querySelector('#remote-gate .remote-gate-head .remote-gate-badge');
            if (entryBadge) entryBadge.classList.toggle('hidden', this.remoteGateEntry === 'settings');
            const done = document.getElementById('btn-remote-gate-done');
            const useDefault = document.getElementById('btn-remote-gate-default');
            if (done) done.classList.toggle('hidden', manual || detecting);
            if (useDefault) useDefault.classList.toggle('hidden', manual);

            const probe = document.getElementById('remote-gate-probe');
            if (probe) probe.classList.toggle('hidden', !detecting);

            // Enquanto os testes rodam, a lista sai de cena para não competir
            // com a pergunta do passo atual.
            const detectBox = document.getElementById('remote-gate-detect-box');
            const catalogHead = document.getElementById('remote-gate-catalog-head');
            const filters = document.getElementById('remote-gate-filters');
            const grid = document.getElementById('remote-gate-grid');
            [detectBox, catalogHead, filters, grid].forEach(function (el) {
                if (el) el.classList.toggle('hidden', detecting);
            });

            if (manual) this.renderRemoteGateManual();
            else {
                this.renderRemoteGateFilters();
                this.renderRemoteGateCatalog();
            }
            if (detecting) this.renderRemoteGateProbe();
        }
    });
})();
