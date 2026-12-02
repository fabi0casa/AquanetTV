/**
 * Aquanet TV - Controlador: comandos com o mini guia aberto.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        dispatchMiniGuideAction(action) {
            switch (action) {
                case 'up': this.miniGuideMoveVertical(-1); break;
                case 'down': this.miniGuideMoveVertical(1); break;
                case 'left':
                    if (this.profileZapsWithArrows()) this.channelDown();
                    break;
                case 'right':
                    if (this.profileZapsWithArrows()) this.channelUp();
                    break;
                case 'ok': case 'play_pause': this.miniGuideSelectCurrent(); break;
                case 'back': case 'blue': this.closeMiniGuide(); break;
                default: break;
            }
        }
    });
})();
