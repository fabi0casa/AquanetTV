/**
 * Aquanet TV - Controlador: channel-catalog.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            loadStaticChannel() {
                this.channels = [this.normalizeStaticChannel()];
                window.CHANNELS_DATA = this.channels;
                this.invalidateChannelCache();
                this.rebuildPlaylists();
            },
    
            normalizeStaticChannel() {
                const base = window.CHANNEL_000_STATIC || {
                    id: '000',
                    number: 0,
                    code: '000',
                    name: 'SEM SINAL',
                    title: 'Sinal do Satélite Interrompido',
                    schedule: [],
                    type: 'static'
                };
                const ch = Object.assign({}, base);
                ch.key = 'static:000';
                ch.categoryId = 'static';
                ch.category = 'Sem Sinal';
                ch.type = 'static';
                ch.epg = { hasEpg: false };
                return ch;
            },
    
            setProviderData(data) {
                this.providerData = data;
                const staticCh = this.normalizeStaticChannel();
                const channels = (data.channels || []).slice(0, 12000).map((ch, idx) => {
                    if (!ch.key) ch.key = `ch:${ch.number || idx + 1}`;
                    return ch;
                });
                this.channels = [staticCh, ...channels];
                window.CHANNELS_DATA = this.channels;
                this.invalidateChannelCache();
                this.rebuildPlaylists();
            },
    
            rebuildPlaylists() {
                const cats = (this.providerData && Array.isArray(this.providerData.categories))
                    ? this.providerData.categories
                    : this.deriveCategories();
    
                const favorites = this.store.getFavorites();
                const favoriteCount = this.channels.filter(ch => ch.number !== 0 && favorites.indexOf(ch.key) !== -1).length;
    
                this.playlists = [
                    { id: 'all', name: 'Todos os Canais', count: Math.max(0, this.channels.length - 1) },
                    { id: 'favorites', name: 'Favoritos', count: favoriteCount }
                ];
    
                cats.forEach(cat => {
                    if (!cat || !cat.id) return;
                    this.playlists.push({ id: String(cat.id), name: cat.name || 'Categoria', count: cat.count || 0 });
                });
    
                if (!this.playlists.some(p => p.id === this.playlistId)) {
                    this.playlistId = 'all';
                    this.store.saveSettings({ activePlaylistId: 'all' });
                }
    
                this.renderPlaylistChips();
                this.updatePlaylistFilterLabel();
            },
    
            deriveCategories() {
                const map = new Map();
                this.channels.forEach(ch => {
                    if (!ch || ch.number === 0) return;
                    const id = ch.categoryId || `group:${ch.category || 'Geral'}`;
                    if (!map.has(id)) map.set(id, { id, name: ch.category || 'Geral', count: 0 });
                    map.get(id).count += 1;
                });
                const compareNames = window.compareChannelGroupNames
                    || ((a, b) => String(a).localeCompare(String(b), 'pt-BR'));
                return Array.from(map.values()).sort((a, b) => compareNames(a.name, b.name));
            },
    
            invalidateChannelCache() {
                this._visibleChannelsCache = null;
                this._visibleChannelsPlaylist = null;
                this._channelIndexByKey = null;
            }
    });
})();
