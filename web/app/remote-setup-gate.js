/**
 * Aquanet TV - Tela de configuração do controle (depois do idioma).
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        bindRemoteGate() {
            if (this._remoteGateBound) return;
            this._remoteGateBound = true;

            const on = (id, fn) => {
                const el = document.getElementById(id);
                if (el) el.addEventListener('click', fn);
            };

            on('btn-remote-gate-detect', () => this.startRemoteGateDetection());
            on('btn-remote-gate-manual', () => this.openRemoteGateManual());
            on('btn-remote-gate-probe-skip', () => this.skipRemoteGateProbe());
            on('btn-remote-gate-probe-cancel', () => this.cancelRemoteGateDetection());
            on('btn-remote-gate-capture-skip', () => this.skipRemoteGateManual());
            on('btn-remote-gate-capture-back', () => this.previousRemoteGateManual());
            on('btn-remote-gate-manual-cancel', () => this.cancelRemoteGateManual());
            on('btn-remote-gate-default', () => this.selectRemoteGateModel('padrao'));
            on('btn-remote-gate-done', () => this.finishRemoteGate());

            const filters = document.getElementById('remote-gate-filters');
            if (filters) {
                filters.addEventListener('click', (event) => {
                    const btn = event.target.closest('[data-gate-filter]');
                    if (btn) this.setRemoteGateFilter(btn.getAttribute('data-gate-filter'));
                });
            }

            const grid = document.getElementById('remote-gate-grid');
            if (grid) {
                grid.addEventListener('click', (event) => {
                    const btn = event.target.closest('[data-gate-model]');
                    if (btn) this.selectRemoteGateModel(btn.getAttribute('data-gate-model'));
                });
            }

            const modes = document.getElementById('remote-gate-modes');
            if (modes) {
                modes.addEventListener('click', (event) => {
                    const btn = event.target.closest('[data-remote-setup-mode]');
                    if (btn) this.startRemoteGateManual(btn.getAttribute('data-remote-setup-mode'));
                });
            }
        },

        openRemoteGate(options) {
            const gate = document.getElementById('remote-gate');
            const api = window.AquanetRemoteProfiles;
            if (!gate) return;

            this.isRemoteGateOpen = true;
            this.remoteGateEntry = options && options.from === 'settings' ? 'settings' : 'first-run';
            this.remoteGateMode = 'catalog';
            this.remoteGateFilter = 'all';
            this.remoteGateSelectedId = (this.remoteProfileState && this.remoteProfileState.activeId) || 'padrao';
            this.remoteGateDetection = null;
            this.remoteGateSamples = [];
            this.remoteGateProbeIndex = 0;
            this.remoteGateCapturing = false;
            this.remoteGateManualActions = [];
            this.remoteGateManualIndex = 0;
            this.remoteGateManualBindings = {};
            this.remoteGateSuggestedKeymap = api ? api.platformKeymap() : null;

            gate.classList.remove('hidden');
            if (window.AquanetI18n) window.AquanetI18n.apply(gate);
            this.renderRemoteGate();
            this.showRemoteGateIdleStatus();
            this.focusRemoteGate(0);
        },

        remoteGateManualProfile() {
            const api = window.AquanetRemoteProfiles;
            const state = this.remoteProfileState || {};
            const id = this.remoteGateSelectedId || state.detectedId || state.activeId;
            return api && id ? api.resolveProfile(id) : null;
        },

        // Modelo com poucos botões: sugere o modo simplificado, mas nunca
        // pula a pergunta Padrão/Simplificado.
        remoteGateRecommendedMode() {
            const visual = window.AquanetRemoteSetupVisual;
            const simple = visual && visual.isSimpleProfile(this.remoteGateManualProfile());
            return simple ? 'simple' : 'full';
        },

        closeRemoteGate() {
            const gate = document.getElementById('remote-gate');
            if (gate) gate.classList.add('hidden');
            this.isRemoteGateOpen = false;
            this.remoteGateCapturing = false;
            this.remoteGateMode = 'catalog';
        },

        finishRemoteGate() {
            const state = this.remoteProfileState;
            if (!state) return;

            const id = this.remoteGateSelectedId || state.activeId || 'padrao';
            const entry = this.remoteGateEntry;
            state.setupDone = true;
            state.setupMode = id === 'custom' && state.customMode === 'simple' ? 'simple' : 'full';
            this.store.saveRemoteProfile(state);

            if (typeof this.applyRemoteProfile === 'function') {
                this.applyRemoteProfile(id, { source: 'setup' });
            }
            this.closeRemoteGate();

            if (entry === 'settings') {
                if (this.isSettingsOpen) this.renderRemoteProfiles();
                return;
            }
            this.initGenericIPTV();
        }
    });
})();
