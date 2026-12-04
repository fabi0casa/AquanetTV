/**
 * Aquanet TV - Controlador: comandos com o guia de programação aberto.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        dispatchGuideAction(action) {
            if (this.guidePlaylistFocus >= 0) {
                switch (action) {
                    case 'left': this.moveGuidePlaylistFocus(-1); return;
                    case 'right': this.moveGuidePlaylistFocus(1); return;
                    case 'down': this.blurGuidePlaylists(); return;
                    case 'up': return;
                    case 'ok': case 'play_pause': this.activateGuidePlaylistFocus(); return;
                    default: break;
                }
            } else if (action === 'up' && this.guideSelectedIndex === 0) {
                this.focusGuidePlaylists();
                return;
            }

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
        },

        getGuidePlaylistChips() {
            const bar = document.getElementById('epg-playlist-bar');
            return bar ? Array.from(bar.querySelectorAll('[data-playlist]')) : [];
        },

        focusGuidePlaylists() {
            const chips = this.getGuidePlaylistChips();
            if (!chips.length) return;
            const active = this.playlists.findIndex(p => p.id === this.playlistId);
            this.guidePlaylistFocus = active >= 0 ? active : 0;
            this.syncGuidePlaylistFocus();
        },

        blurGuidePlaylists() {
            this.guidePlaylistFocus = -1;
            this.syncGuidePlaylistFocus();
        },

        moveGuidePlaylistFocus(delta) {
            const chips = this.getGuidePlaylistChips();
            if (!chips.length) return;
            const total = chips.length;
            const current = this.guidePlaylistFocus >= 0 ? this.guidePlaylistFocus : 0;
            this.guidePlaylistFocus = (current + delta + total) % total;
            this.syncGuidePlaylistFocus();
        },

        syncGuidePlaylistFocus() {
            this.getGuidePlaylistChips().forEach((chip, idx) => {
                const focused = idx === this.guidePlaylistFocus;
                chip.classList.toggle('focused', focused);
                if (focused) chip.scrollIntoView({ block: 'nearest', inline: 'center' });
            });
        },

        activateGuidePlaylistFocus() {
            const chip = this.getGuidePlaylistChips()[this.guidePlaylistFocus];
            if (!chip) return;
            const id = chip.getAttribute('data-playlist');
            if (id) this.setPlaylist(id);
            const active = this.playlists.findIndex(p => p.id === this.playlistId);
            this.guidePlaylistFocus = active >= 0 ? active : 0;
            this.syncGuidePlaylistFocus();
        }
    });
})();
