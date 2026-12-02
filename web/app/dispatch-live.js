/**
 * Aquanet TV - Controlador: comandos na tela ao vivo (canal, volume, atalhos).
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        dispatchLiveAction(action) {
            switch (action) {
                case 'up':
                    if (this.isBannerVisible) this.bannerBrowse(-1);
                    else this.volumeUp();
                    break;
                case 'down':
                    if (this.isBannerVisible) this.bannerBrowse(1);
                    else this.volumeDown();
                    break;
                case 'left':
                    if (this.isBannerVisible && !this.profileZapsWithArrows()) this.bannerBrowse(-1);
                    else this.channelDown();
                    break;
                case 'right':
                    if (this.isBannerVisible && !this.profileZapsWithArrows()) this.bannerBrowse(1);
                    else this.channelUp();
                    break;
                case 'ok':
                    if (this.isBannerVisible && this.bannerChannelKey !== (this.channels[this.currentChannelIndex] || {}).key) {
                        this.confirmBannerTune();
                    } else {
                        this.handleOkPress();
                    }
                    break;
                case 'back':
                    this.hideBanner();
                    break;
                case 'ch_up': this.channelUp(); break;
                case 'ch_down': this.channelDown(); break;
                case 'vol_up': this.volumeUp(); break;
                case 'vol_down': this.volumeDown(); break;
                case 'mute': this.toggleMute(); break;
                case 'info': this.toggleBanner(); break;
                case 'guide': this.toggleGuide(); break;
                case 'play_pause': this.togglePlayback(); break;
                case 'red': this.openVod(); break;
                case 'green': this.openPlaylistModal(); break;
                case 'yellow': this.toggleFavoriteCurrent(); break;
                case 'blue': this.toggleMiniGuide(); break;
                case 'settings':
                    if (this.profileHasColors()) this.openSettings('account');
                    else this.toggleQuickActions(true);
                    break;
                default: break;
            }
        }
    });
})();
