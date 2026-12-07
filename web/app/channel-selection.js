/**
 * Aquanet TV - Controlador: channel-selection.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            getChannelIndex(channel) {
                if (!channel) return -1;
                if (!this._channelIndexByKey) {
                    this._channelIndexByKey = new Map();
                    this.channels.forEach((ch, idx) => {
                        if (ch && ch.key) this._channelIndexByKey.set(ch.key, idx);
                    });
                }
                const idx = this._channelIndexByKey.get(channel.key);
                return idx === undefined ? this.channels.indexOf(channel) : idx;
            },
    
            getVisibleChannels() {
                if (this._visibleChannelsCache && this._visibleChannelsPlaylist === this.playlistId) {
                    return this._visibleChannelsCache;
                }
    
                let visible;
                if (this.playlistId === 'favorites') {
                    const favorites = this.store.getFavorites();
                    visible = this.channels.filter(ch => ch.number !== 0 && favorites.indexOf(ch.key) !== -1);
                } else if (this.playlistId === 'all') {
                    visible = this.channels;
                } else {
                    visible = this.channels.filter(ch => ch.categoryId === this.playlistId);
                }
    
                this._visibleChannelsCache = visible;
                this._visibleChannelsPlaylist = this.playlistId;
                return visible;
            },
    
            getPlaylistName(id) {
                const playlist = this.playlists.find(p => p.id === (id === undefined ? this.playlistId : id));
                return playlist ? playlist.name : t('common.allChannels');
            },
    
            updatePlaylistFilterLabel() {
                const el = document.getElementById('epg-channels-filter');
                if (el) el.innerText = t('guide.playlist', { name: this.getPlaylistName() });
            },
    
            renderPlaylistChips() {
                const bar = document.getElementById('epg-playlist-bar');
                if (!bar) return;
                bar.innerHTML = this.playlists.map(p => {
                    const active = p.id === this.playlistId ? ' active' : '';
                    const count = p.id === 'favorites' ? ` (${p.count})` : ` (${p.count})`;
                    return `<button type="button" class="epg-playlist-chip${active}" data-playlist="${escapeHtml(p.id)}">${escapeHtml(String(p.name).toUpperCase())}${count}</button>`;
                }).join('');
            }
    });
})();
