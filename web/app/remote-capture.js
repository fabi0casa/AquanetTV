/**
 * Aquanet TV - Controlador: remote-capture.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            handleRemoteCapture(key, code) {
                const k = String(key || '').toLowerCase();
                const cancelCapture = k === 'escape' || k === 'back' || Number(code) === 4 || Number(code) === 27;
    
                if (this.detectAwaitKey) {
                    const api = window.AquanetRemoteProfiles;
                    const probeAction = api ? api.actionIdForProbe(this.detectAwaitKey) : null;
                    const detected = probeAction ? this.resolveRemoteAction(key, code) : null;
    
                    // Voltar/Esc cancela a deteccao, exceto no passo que pede justamente a tecla Voltar.
                    if (cancelCapture && probeAction !== 'back') {
                        this.cancelRemoteDetection();
                        return true;
                    }
    
                    if (probeAction && detected !== probeAction) {
                        const status = document.getElementById('remote-detect-status');
                        if (status) {
                            status.classList.add('active');
                            status.innerText = `Tecla "${key || code}" não é a esperada (${this.getActionLabel(probeAction)}). Tente outra tecla ou use os botões abaixo.`;
                        }
                        return true;
                    }
    
                    this.answerDetect('yes', key, code);
                    return true;
                }
    
                if (this.remapAction) {
                    if (cancelCapture) {
                        this.remapAction = null;
                        const status = document.getElementById('remote-test-status');
                        if (status) {
                            status.classList.remove('active');
                            status.innerText = 'Remapeamento cancelado.';
                        }
                        return true;
                    }
                    const action = this.remapAction;
                    const normalizedKey = String(key || '').toLowerCase();
                    const numericCode = Number(code) || 0;
    
                    // Remove conflito: uma tecla só pode executar uma ação.
                    let customConflict = null;
                    Object.keys(this.remoteMap).forEach(id => {
                        if (id === action) return;
                        const binding = this.remoteMap[id];
                        if (!binding) return;
                        const sameKey = normalizedKey && binding.key && String(binding.key).toLowerCase() === normalizedKey;
                        const sameCode = numericCode && Number(binding.code) === numericCode;
                        if (sameKey || sameCode) {
                            delete this.remoteMap[id];
                            customConflict = id;
                        }
                    });
    
                    const defaultConflict = this.defaultActionFor(key, code);
                    const shadowedDefault = defaultConflict && defaultConflict !== action ? defaultConflict : null;
    
                    this.remoteMap[action] = { key: key || '', code: numericCode };
                    this.persistRemoteOverrides();
                    this.remapAction = null;
                    this.renderRemoteList();
    
                    const status = document.getElementById('remote-test-status');
                    if (status) {
                        status.classList.add('active');
                        let message = `Ação "${this.getActionLabel(action)}" mapeada para ${key || 'código ' + code}.`;
                        if (customConflict) message += ` A tecla foi removida de "${this.getActionLabel(customConflict)}".`;
                        if (shadowedDefault) message += ` Atenção: esta tecla também é o padrão de "${this.getActionLabel(shadowedDefault)}".`;
                        status.innerText = message;
                    }
                    return true;
                }
    
                if (this.remoteTestMode) {
                    if (cancelCapture) {
                        this.remoteTestMode = false;
                        const status = document.getElementById('remote-test-status');
                        if (status) {
                            status.classList.remove('active');
                            status.innerText = 'Modo de teste encerrado.';
                        }
                        return true;
                    }
                    const action = this.resolveRemoteAction(key, code);
                    const status = document.getElementById('remote-test-status');
                    if (status) {
                        status.classList.add('active');
                        status.innerText = `Tecla detectada: ${key || '(sem nome)'} | código ${Number(code) || 0} → ação: ${action ? this.getActionLabel(action) : 'não mapeada'}`;
                    }
                    return true;
                }
    
                return false;
            }
    });
})();
