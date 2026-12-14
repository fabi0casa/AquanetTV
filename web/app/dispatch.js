/**
 * Aquanet TV - Controlador: entrada de comandos do controle remoto.
 * Só decide qual tela está ativa e delega a ação para o módulo dela.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        dispatchRemoteAction(action) {
            if (!action) return;

            if (this.isRemoteGateOpen) {
                if (this.remoteGateCapturing) return;
                if (action === 'up') this.moveRemoteGate(-1, true);
                else if (action === 'down') this.moveRemoteGate(1, true);
                else if (action === 'left') this.moveRemoteGate(-1, false);
                else if (action === 'right') this.moveRemoteGate(1, false);
                else if (action === 'ok' || action === 'play_pause') this.activateRemoteGate();
                else if (action === 'back') this.remoteGateBack();
                return;
            }

            if (this.isLanguageGateOpen) {
                if (action === 'up' || action === 'left') this.moveLanguageGate(-1);
                else if (action === 'down' || action === 'right') this.moveLanguageGate(1);
                else if (action === 'ok' || action === 'play_pause') this.activateLanguageGate();
                return;
            }

            if (this.isZoomGateOpen) {
                if (action === 'up' || action === 'left') this.moveZoomGate(-1);
                else if (action === 'down' || action === 'right') this.moveZoomGate(1);
                else if (action === 'ok' || action === 'play_pause') this.activateZoomGate();
                return;
            }

            if (this.isRemoteLearnOpen) {
                if (action === 'up' || action === 'left') this.moveRemoteLearn(-1);
                else if (action === 'down' || action === 'right') this.moveRemoteLearn(1);
                else if (action === 'ok' || action === 'play_pause') this.applyRemoteLearn(false);
                else if (action === 'back') this.applyRemoteLearn(true);
                return;
            }

            if (this.isQuickActionsOpen) {
                if (action === 'back' || action === 'settings') {
                    this.toggleQuickActions(false);
                    return;
                }
                if (action === 'up') this.moveQuickAction(-1);
                else if (action === 'down') this.moveQuickAction(1);
                else if (action === 'ok' || action === 'play_pause') this.activateQuickAction();
                return;
            }

            if (this.isReminderOpen) {
                if (action === 'left' || action === 'up') this.moveReminderFocus(-1);
                else if (action === 'right' || action === 'down') this.moveReminderFocus(1);
                else if (action === 'ok' || action === 'play_pause') this.activateReminderFocus();
                else if (action === 'back') this.hideReminderPopup();
                return;
            }

            if (this.isVodOpen) {
                this.handleVodAction(action);
                return;
            }

            if (this.isSettingsOpen) {
                if (action === 'back' || action === 'settings') {
                    this.closeSettings();
                    return;
                }
                if (this.remapAction || this.remoteTestMode) {
                    // As teclas são capturadas pelo modo de teste/remapeamento.
                    return;
                }
                if (action === 'left') this.moveSettingsTab(-1);
                else if (action === 'right') this.moveSettingsTab(1);
                else if (action === 'up') this.moveSettingsFocus(-1);
                else if (action === 'down') this.moveSettingsFocus(1);
                else if (action === 'ok' || action === 'play_pause') this.activateSettingsFocus();
                return;
            }

            if (this.isPlaylistModalOpen) {
                if (action === 'up') this.movePlaylistModalSelection(-1);
                else if (action === 'down') this.movePlaylistModalSelection(1);
                else if (action === 'ok' || action === 'play_pause') this.activatePlaylistModalSelection();
                else if (action === 'back' || action === 'yellow') this.closePlaylistModal();
                return;
            }

            if (this.isLoginOpen()) {
                if (action === 'back') {
                    const saved = window.GenericIPTVManager.getSavedConfig();
                    if (saved) this.closeLoginModal();
                    else this.requestExit();
                } else if (action === 'up' || action === 'left') {
                    this.focusLoginIndex(this.loginFocusIndex - 1);
                } else if (action === 'down' || action === 'right') {
                    this.focusLoginIndex(this.loginFocusIndex + 1);
                } else if (action === 'ok') {
                    this.activateLoginFocus();
                }
                return;
            }

            if (this.isGuideOpen) {
                this.dispatchGuideAction(action);
                return;
            }

            if (this.isMiniGuideOpen) {
                this.dispatchMiniGuideAction(action);
                return;
            }

            if (this.dialDigits && action === 'ok') {
                this.confirmDial();
                return;
            }

            this.dispatchLiveAction(action);
        }
    });
})();
