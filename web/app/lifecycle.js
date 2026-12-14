/**
 * Aquanet TV - Controlador: lifecycle.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            async init() {
                this.applyScreenEffect();
                this.applyVideoFilter();
                this.buildEPGGrid();
                this.buildMiniGuide();
    
                const initialIndex = this.channels.length > 1 ? 1 : 0;
                this.tuneChannelByIndex(initialIndex, false);
    
                this.bindSystemKeyboard();
                this.bindKeyboard();
                this.bindSettingsShortcut();
                this.bindOSDInteractions();
                this.bindPlaylistModal();
                this.bindVodModal();
                this.bindVodProgress();
                this.bindVodPlayerAutohide();
                this.bindChannelLogoFallback();
                this.bindSettingsModal();
                this.bindRemoteGate();
                this.bindReminderPopup();
                this.bindLoginModal();
                this.bindTouchControls();
                this.bindRealRemoteListener();
                this.applyProfileToUI();
    
                this.updateClock();
                setInterval(() => this.updateClock(), 1000);
    
                this.startReminderLoop();
    
                this.showBanner(6000);
    
                this.notifyNativeReady();

                if (window.AquanetI18n && typeof window.AquanetI18n.onChange === 'function') {
                    window.AquanetI18n.onChange(() => this.handleLanguageChanged());
                }
                this.renderLanguagePanel();

                // Primeiro acesso: idioma e depois configuração do controle,
                // antes do login do provedor.
                if (window.AquanetI18n && !window.AquanetI18n.hasChosenLanguage()) {
                    this.openLanguageGate();
                    return;
                }

                // Depois do idioma e antes do controle: tamanho da interface.
                if (!this.store.getSettings().uiZoomDone) {
                    this.openZoomGate();
                    return;
                }

                if (this.remoteProfileState && !this.remoteProfileState.setupDone) {
                    this.openRemoteGate();
                    return;
                }

                await this.initGenericIPTV();
            },
    
            notifyNativeReady() {
                try {
                    if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'APP_READY' }));
                    }
                } catch (e) {}
            },
    
            requestExit() {
                try {
                    if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'EXIT_APP' }));
                    }
                } catch (e) {}
            }
    });
})();
