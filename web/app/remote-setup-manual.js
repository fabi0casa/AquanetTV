/**
 * Aquanet TV - Configuração manual tecla por tecla.
 */
(function () {
    'use strict';

    function t(key, vars) {
        return window.AquanetI18n.t(key, vars);
    }

    Object.assign(window.RetroTVController.prototype, {
        openRemoteGateManual() {
            // A pergunta Padrão/Simplificado aparece sempre. O tipo do modelo
            // só decide qual dos dois botões já vem focado.
            this.remoteGateMode = 'manual';
            this.remoteGateCapturing = false;
            this.renderRemoteGate();
            const recommended = this.remoteGateRecommendedMode();
            const target = document.querySelector(
                '#remote-gate-modes [data-remote-setup-mode="' + recommended + '"]'
            );
            if (target) {
                const list = this.getRemoteGateFocusables();
                this.focusRemoteGate(list.indexOf(target));
            }
        },

        startRemoteGateManual(mode) {
            const visual = window.AquanetRemoteSetupVisual;
            if (!visual) return;
            this.remoteGateManualMode = mode === 'simple' ? 'simple' : 'full';
            this.remoteGateManualActions = visual.actionList(this.remoteGateManualMode);
            this.remoteGateManualBindings = {};
            this.remoteGateManualIndex = 0;
            this.remoteGateMode = 'manual-capture';
            this.remoteGateCapturing = true;
            this.renderRemoteGate();

            const skip = document.getElementById('btn-remote-gate-capture-skip');
            if (skip) {
                const list = this.getRemoteGateFocusables();
                this.focusRemoteGate(list.indexOf(skip));
            }
        },

        handleRemoteGateManualKey(key, code) {
            const actions = this.remoteGateManualActions || [];
            const action = actions[this.remoteGateManualIndex];
            if (!action) {
                this.finishRemoteGateManual();
                return true;
            }

            const bindings = this.remoteGateManualBindings || {};
            const normalizedKey = String(key || '').toLowerCase();
            const numericCode = Number(code) || 0;

            // No controle da TV não dá para clicar em "Pular tecla": Voltar
            // pula o passo atual (menos quando é a própria tecla Voltar).
            if (action !== 'back' && window.AquanetRemoteKeys.isBackKey(key, code)) {
                this.skipRemoteGateManual();
                return true;
            }

            // Sem nome nem código não há o que vincular: continua esperando.
            if (!numericCode && (!normalizedKey || normalizedKey === 'unidentified')) return true;

            // Uma tecla física só pode executar uma ação.
            Object.keys(bindings).forEach(function (other) {
                if (other === action) return;
                const binding = bindings[other];
                if (!binding) return;
                const sameKey = normalizedKey && binding.key && String(binding.key).toLowerCase() === normalizedKey;
                const sameCode = numericCode && Number(binding.code) === numericCode;
                if (sameKey || sameCode) delete bindings[other];
            });

            // TVs costumam mandar "Unidentified" e o código numérico; guardar
            // o nome faria qualquer tecla sem nome casar com esta ação.
            bindings[action] = {
                key: normalizedKey === 'unidentified' ? '' : (key || ''),
                code: numericCode
            };
            this.remoteGateManualBindings = bindings;
            this.remoteGateManualIndex += 1;

            if (this.remoteGateManualIndex >= actions.length) this.finishRemoteGateManual();
            else this.renderRemoteGateManual();
            return true;
        },

        finishRemoteGateManual() {
            this.remoteGateCapturing = false;
            const bindings = this.remoteGateManualBindings || {};
            const count = Object.keys(bindings).length;
            const state = this.remoteProfileState;

            if (count) {
                state.customMode = this.remoteGateManualMode;
                state.customBindings = bindings;
                this.store.saveRemoteProfile(state);
                this.remoteGateSelectedId = 'custom';
                this.setRemoteGateStatus(t('remote.gate.manualSaved', { count: count }));
            } else {
                this.remoteGateSelectedId = 'padrao';
                this.setRemoteGateStatus(t('remote.gate.manualEmpty'));
            }

            this.remoteGateFilter = 'all';
            this.remoteGateMode = 'catalog';
            this.renderRemoteGate();

            const done = document.getElementById('btn-remote-gate-done');
            if (done) {
                const list = this.getRemoteGateFocusables();
                this.focusRemoteGate(list.indexOf(done));
            }
        }
    });
})();
