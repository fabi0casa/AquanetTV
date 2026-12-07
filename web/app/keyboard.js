/**
 * Aquanet TV - Controlador: keyboard.
 */
(function () {
    'use strict';

    const { digitKeyFromCode } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
            handleOkPress() {
                if (!this.isPowerOn) return;
                if (this.isBannerVisible) {
                    if (this.bannerChannelKey !== (this.channels[this.currentChannelIndex] || {}).key) {
                        this.confirmBannerTune();
                    } else {
                        this.hideBanner();
                    }
                } else {
                    const ch = this.channels[this.currentChannelIndex];
                    this.bannerChannelKey = ch ? ch.key : null;
                    if (ch) this.updateBannerForChannel(ch);
                    this.showBanner(5000);
                }
            },
    
            bindKeyboard() {
                window.addEventListener('keydown', (e) => {
                    const target = e.target;
                    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
                        if (e.key === 'Escape') {
                            e.preventDefault();
                            target.blur();
                            this.focusLoginIndex(this.loginFocusIndex);
                        } else if (e.key === 'Enter' && target.closest && target.closest('#modal-login')) {
                            e.preventDefault();
                            this.handleLoginConnect();
                        }
                        return;
                    }
    
                    const key = e.key || '';
                    const code = e.keyCode || e.which || 0;
    
                    if (this.handleRemoteCapture(key, code)) {
                        e.preventDefault();
                        return;
                    }
    
                    if (/^[0-9]$/.test(key) && !e.ctrlKey && !e.altKey && !e.metaKey) {
                        e.preventDefault();
                        this.dialDigit(key);
                        return;
                    }
                    const digitCode = digitKeyFromCode(code);
                    if (digitCode !== null) {
                        e.preventDefault();
                        this.dialDigit(digitCode);
                        return;
                    }
    
                    if (key === 'F1' || key === 'F2' || key === 'F3' || key === 'F4') {
                        e.preventDefault();
                    }
    
                    // Tecla fora do mapa: pede uma vez o que ela faz; em navegador
                    // (sem controle) responde como OK, para não ficar muda.
                    let action = this.resolveRemoteAction(key, code);
                    if (!action) {
                        if (this.captureUnknownKey(key, code)) {
                            e.preventDefault();
                            return;
                        }
                        action = this.fallbackActionFor();
                    }
    
                    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(key)) {
                        // Teclas normais não precisam de preventDefault geral
                    }
    
                    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' ', 'Escape'].includes(key)) {
                        e.preventDefault();
                    }
    
                    this.dispatchRemoteAction(action);
                });
            },
    
            handleRealRemoteKey(key, keyCode) {
                // Teclado da TV aberto: as teclas do controle digitam no campo.
                if (this.systemKeyboardOpen) {
                    const virtual = { ok: 'Enter', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', back: 'Escape' };
                    this.handleSystemKeyboardKeydown({
                        key: virtual[this.resolveRemoteAction(key, keyCode)] || key,
                        keyCode,
                        preventDefault() {},
                        stopPropagation() {}
                    });
                    return;
                }
                if (this.handleRemoteCapture(key, keyCode)) return;
    
                const active = document.activeElement;
                if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
                    const inputAction = this.resolveRemoteAction(key, keyCode);
                    if (inputAction === 'back') {
                        // Voltar dentro de um campo apenas fecha o teclado.
                        active.blur();
                        this.focusLoginIndex(this.loginFocusIndex);
                        return;
                    }
                }
    
                let action = this.resolveRemoteAction(key, keyCode);
                if (!action) {
                    if (this.captureUnknownKey(key, keyCode)) return;
                    action = this.fallbackActionFor();
                }
                this.dispatchRemoteAction(action);
            },
    
            bindRealRemoteListener() {
                const onMessage = (event) => {
                    try {
                        let payload = event.data;
                        if (typeof payload === 'string') payload = JSON.parse(payload);
                        if (!payload || !payload.type) return;
    
                        if (payload.type === 'KEY_EVENT') {
                            this.handleRealRemoteKey(payload.key, payload.keyCode);
                        } else if (payload.type === 'HTTP_RESPONSE') {
                            if (typeof window.__aquanetNativeHttpResolve === 'function') {
                                window.__aquanetNativeHttpResolve(payload);
                            }
                        }
                    } catch (e) {}
                };
    
                window.addEventListener('message', onMessage);
                document.addEventListener('message', onMessage);
            }
    });
})();
