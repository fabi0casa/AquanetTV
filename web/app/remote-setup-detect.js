/**
 * Aquanet TV - Detecção guiada do controle dentro da tela de configuração.
 */
(function () {
    'use strict';

    function t(key, vars) {
        return window.AquanetI18n.t(key, vars);
    }

    Object.assign(window.RetroTVController.prototype, {
        startRemoteGateDetection() {
            const api = window.AquanetRemoteProfiles;
            if (!api) return;
            this.remoteGateMode = 'detecting';
            this.remoteGateSamples = [];
            this.remoteGateProbeIndex = 0;
            this.remoteGateDetection = null;
            this.remoteGateCapturing = true;
            this.renderRemoteGate();
            this.setRemoteGateStatus(t('remote.gate.detect.running'));

            const skip = document.getElementById('btn-remote-gate-probe-skip');
            if (skip) {
                const list = this.getRemoteGateFocusables();
                this.focusRemoteGate(list.indexOf(skip));
            }
        },

        renderRemoteGateProbe() {
            const api = window.AquanetRemoteProfiles;
            const probes = api ? api.probes() : [];
            if (this.remoteGateProbeIndex >= probes.length) {
                this.finishRemoteGateDetection();
                return;
            }

            const probe = probes[this.remoteGateProbeIndex];
            const step = document.getElementById('remote-gate-probe-step');
            const question = document.getElementById('remote-gate-probe-question');
            const help = document.getElementById('remote-gate-probe-help');
            if (step) {
                step.innerText = t('remote.gate.detect.step', {
                    current: this.remoteGateProbeIndex + 1,
                    total: probes.length
                });
            }
            if (question) question.innerText = probe.question;
            if (help) help.innerText = probe.help || '';
            this.remoteGateCapturing = true;
        },

        handleRemoteGateDetectKey(key, code) {
            const api = window.AquanetRemoteProfiles;
            const probes = api ? api.probes() : [];
            const probe = probes[this.remoteGateProbeIndex];

            // Sem toque na TV, Voltar também serve para pular um teste que o
            // controle não tem.
            if (probe && probe.actionId !== 'back' && window.AquanetRemoteKeys.isBackKey(key, code)) {
                this.skipRemoteGateProbe();
                return true;
            }

            // Evento sem nome nem código não conta como resposta.
            const keyName = String(key || '').toLowerCase();
            if (!Number(code) && (!keyName || keyName === 'unidentified')) return true;

            this.remoteGateSamples.push({
                key: key || '',
                code: Number(code) || 0,
                expected: probe ? probe.actionId : null
            });
            this.remoteGateProbeIndex += 1;
            this.renderRemoteGateProbe();
            return true;
        },

        finishRemoteGateDetection() {
            const api = window.AquanetRemoteProfiles;
            if (!api) return;

            this.remoteGateCapturing = false;
            const platform = (window.AquanetRemotePlatform && window.AquanetRemotePlatform.id) || 'browser';
            const outcome = api.detect(this.remoteGateSamples, platform);
            this.remoteGateDetection = outcome;

            const state = this.remoteProfileState;
            if (outcome.bestKeymapId) {
                state.detectedKeymapId = outcome.bestKeymapId;
                state.detectedId = outcome.bestId || null;
                state.detectedAt = Date.now();
                state.confidence = outcome.confidence;
                this.store.saveRemoteProfile(state);
            }

            if (outcome.bestId) this.remoteGateSelectedId = outcome.bestId;
            this.remoteGateMode = 'catalog';
            this.remoteGateFilter = 'all';
            this.renderRemoteGate();

            const best = outcome.bestId ? api.getProfile(outcome.bestId) : null;
            this.setRemoteGateStatus(best
                ? t('remote.gate.detect.found', { name: best.name, confidence: outcome.confidence })
                : t('remote.gate.detect.unknown'));

            const done = document.getElementById('btn-remote-gate-done');
            if (done) {
                const list = this.getRemoteGateFocusables();
                this.focusRemoteGate(list.indexOf(done));
            }
        }
    });
})();
