/**
 * Aquanet TV - Controlador: remote-capture.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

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
    
                    // Qualquer tecla avança: quem não tem o botão pedido não trava.
                    // Só conta como "sim" quando é a ação do passo; senão é neutra.
                    const matched = probeAction && detected === probeAction;
                    this.answerDetect(matched ? 'yes' : 'unknown', key, code);
                    return true;
                }
    
                if (this.remapAction) {
                    if (cancelCapture) {
                        this.remapAction = null;
                        const status = document.getElementById('remote-test-status');
                        if (status) {
                            status.classList.remove('active');
                            status.innerText = t('remote.test.remapCancelled');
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
                        let message = key
                            ? t('remote.test.mappedTo', { label: this.getActionLabel(action), key: key })
                            : t('remote.test.mappedCode', { label: this.getActionLabel(action), code: code });
                        if (customConflict) message += t('remote.test.conflict', { label: this.getActionLabel(customConflict) });
                        if (shadowedDefault) message += t('remote.test.shadowed', { label: this.getActionLabel(shadowedDefault) });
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
                            status.innerText = t('remote.test.ended');
                        }
                        return true;
                    }
                    const action = this.resolveRemoteAction(key, code);
                    const status = document.getElementById('remote-test-status');
                    if (status) {
                        status.classList.add('active');
                        status.innerText = t('remote.test.detected', {
                            key: key || t('remote.test.noName'),
                            code: Number(code) || 0,
                            action: action ? this.getActionLabel(action) : t('remote.test.unmapped')
                        });
                    }
                    return true;
                }
    
                return false;
            }
    });
})();
