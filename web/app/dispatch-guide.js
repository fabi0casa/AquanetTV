/**
 * Aquanet TV - Controlador: comandos com o guia de programação aberto.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        dispatchGuideAction(action) {
            switch (action) {
                case 'up': this.guideMoveVertical(-1); break;
                case 'down': this.guideMoveVertical(1); break;
                case 'left': this.guideMoveHorizontal(-1); break;
                case 'right': this.guideMoveHorizontal(1); break;
                case 'ok': case 'play_pause': this.guideSelectCurrent(); break;
                case 'back': case 'guide': this.closeGuide(); break;
                case 'blue': this.openSettings('account'); break;
                case 'red': this.openVod(); break;
                case 'green': this.openPlaylistModal(); break;
                case 'yellow': this.toggleReminderForSelected(); break;
                case 'info': this.toggleBanner(); break;
                case 'ch_up': this.channelUp(); break;
                case 'ch_down': this.channelDown(); break;
                case 'vol_up': this.volumeUp(); break;
                case 'vol_down': this.volumeDown(); break;
                case 'mute': this.toggleMute(); break;
                case 'settings':
                    if (this.profileHasColors()) this.openSettings('account');
                    else this.toggleQuickActions(true);
                    break;
                default: break;
            }
        }
    });
})();
