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
