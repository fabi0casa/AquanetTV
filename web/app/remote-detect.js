/**
 * Aquanet TV - Controlador: detecção guiada na aba CONTROLE REMOTO.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        startRemoteDetection() {
            const api = window.AquanetRemoteProfiles;
            if (!api) return;

            this.remoteTestMode = false;
            this.remapAction = null;
            this.detectState = { index: 0, samples: [], result: null };
            this.detectAwaitKey = true;

            const panel = document.getElementById('remote-detect-panel');
            if (panel) panel.classList.remove('hidden');
            const result = document.getElementById('remote-detect-result');
            if (result) result.classList.add('hidden');

            this.renderDetectStep();
        },

        renderDetectStep() {
            const api = window.AquanetRemoteProfiles;
            const panel = document.getElementById('remote-detect-panel');
            if (!api || !panel || !this.detectState) return;

            const probes = api.probes();
            const state = this.detectState;
            if (state.index >= probes.length) {
                this.finishRemoteDetection();
                return;
            }

            const probe = probes[state.index];
            panel.classList.remove('hidden');

            const step = document.getElementById('remote-detect-step');
            const question = document.getElementById('remote-detect-question');
            const help = document.getElementById('remote-detect-help');
            const status = document.getElementById('remote-detect-status');
            const result = document.getElementById('remote-detect-result');

            if (step) step.innerText = t('remote.detect.step', { current: state.index + 1, total: probes.length });
            if (question) question.innerText = probe.question;
            if (help) help.innerText = probe.help || '';
            if (result) result.classList.add('hidden');
            if (status) {
                status.classList.add('active');
                status.innerText = t('remote.test.waitingKey');
            }

            this.detectAwaitKey = probe.id;
        },

        recordDetectSample(key, code) {
            if (!this.detectState) return;
            const api = window.AquanetRemoteProfiles;
            const probe = api ? api.probes()[this.detectState.index] : null;
            this.detectState.samples.push({
                key: key || '',
                code: Number(code) || 0,
                expected: probe ? probe.actionId : null
            });
            this.detectState.index += 1;
            this.renderDetectStep();
        },

        skipDetectProbe() {
            if (!this.detectState) return;
            this.detectState.index += 1;
            this.renderDetectStep();
        },

        answerDetect() {
            this.skipDetectProbe();
        },

        finishRemoteDetection() {
            const api = window.AquanetRemoteProfiles;
            if (!api || !this.detectState) return;

            this.detectAwaitKey = null;
            const platform = (window.AquanetRemotePlatform && window.AquanetRemotePlatform.id) || 'browser';
            const outcome = api.detect(this.detectState.samples, platform);
            this.detectState.result = outcome;

            if (outcome.bestKeymapId) {
                this.remoteProfileState.detectedId = outcome.bestId || null;
                this.remoteProfileState.detectedKeymapId = outcome.bestKeymapId;
                this.remoteProfileState.detectedAt = Date.now();
                this.remoteProfileState.confidence = outcome.confidence;
                this.store.saveRemoteProfile(this.remoteProfileState);
            }

            const best = outcome.applyId ? api.getProfile(outcome.applyId) : null;
            const current = api.resolveProfile(this.remoteProfileState.activeId);

            const step = document.getElementById('remote-detect-step');
            const status = document.getElementById('remote-detect-status');
            const result = document.getElementById('remote-detect-result');
            const text = document.getElementById('remote-detect-result-text');
            const apply = document.getElementById('btn-remote-detect-apply');

            if (step) step.innerText = t('remote.detect.result');
            if (status) {
                status.classList.add('active');
                status.innerText = t('remote.test.detectDone');
            }
            if (text) {
                text.innerText = best
                    ? t('remote.test.detectFound', { name: best.name, confidence: outcome.confidence, current: current.name })
                    : t('remote.test.detectUnknown', { current: current.name });
            }
            if (apply) apply.classList.toggle('hidden', !best);
            if (result) result.classList.remove('hidden');

            this.renderRemoteProfiles();
        }
    });
})();
