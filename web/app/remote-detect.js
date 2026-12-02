/**
 * Aquanet TV - Controlador: remote-detect.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            startRemoteDetection() {
                const api = window.AquanetRemoteProfiles;
                if (!api) return;
    
                this.remoteTestMode = false;
                this.remapAction = null;
                this.detectState = { index: 0, answers: {}, result: null };
                this.detectAwaitKey = null;
    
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
    
                if (step) step.innerText = `PASSO ${state.index + 1} DE ${probes.length}`;
                if (question) question.innerText = probe.question;
                if (help) help.innerText = probe.help || '';
                if (result) result.classList.add('hidden');
                if (status) {
                    status.classList.add('active');
                    status.innerText = 'Aguardando a tecla... (ou use os botões abaixo)';
                }
    
                this.detectAwaitKey = probe.id;
            },
    
            answerDetect(verdict, key, code) {
                const api = window.AquanetRemoteProfiles;
                if (!api || !this.detectState) return;
    
                const probes = api.probes();
                const probe = probes[this.detectState.index];
                if (!probe) return;
    
                this.detectState.answers[probe.id] = {
                    verdict: verdict,
                    key: key || null,
                    code: Number(code) || 0
                };
                this.detectAwaitKey = null;
                this.detectState.index += 1;
                this.renderDetectStep();
            },
    
            finishRemoteDetection() {
                const api = window.AquanetRemoteProfiles;
                if (!api || !this.detectState) return;
    
                this.detectAwaitKey = null;
                const outcome = api.detect(this.detectState.answers, this.remoteProfileState.activeId);
                this.detectState.result = outcome;
    
                if (outcome.bestId) {
                    this.remoteProfileState.detectedId = outcome.bestId;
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
    
                if (step) step.innerText = 'RESULTADO';
                if (status) {
                    status.classList.add('active');
                    status.innerText = 'Detecção concluída.';
                }
                if (text) {
                    text.innerText = best
                        ? `Seu controle parece ser "${best.name}" (${outcome.confidence}% de certeza). O perfil "${current.name}" continua ativo até você confirmar.`
                        : `Não deu para identificar com segurança. Vamos manter o perfil "${current.name}", que é o comportamento padrão do app.`;
                }
                if (apply) apply.classList.toggle('hidden', !best);
                if (result) result.classList.remove('hidden');
    
                this.renderRemoteProfiles();
            }
    });
})();
