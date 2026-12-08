/**
 * Aquanet TV - Controlador: playlist-modal.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            renderPlaylistOptions() {
                const list = document.getElementById('playlist-options-list');
                if (!list) return;
    
                list.innerHTML = this.playlists.map(p => {
                    const isCurrent = p.id === this.playlistId;
                    return `
                        <div class="playlist-card${isCurrent ? ' is-current' : ''}" data-playlist-card="${escapeHtml(p.id)}" tabindex="0">
                            <div class="playlist-flag-bubble">
                                <span class="playlist-flag-icon">${p.id === 'all' ? 'ALL' : (p.id === 'favorites' ? 'FAV' : escapeHtml(String(p.name).slice(0, 3).toUpperCase()))}</span>
                            </div>
                            <div class="playlist-card-content">
                                <div class="playlist-card-title-row">
                                    <span class="playlist-title">${escapeHtml(p.name)}</span>
                                    <div class="playlist-card-badges">
                                        ${isCurrent ? `<span class="playlist-current-tag">${escapeHtml(t('miniGuide.onAir'))}</span>` : ''}
                                        <span class="playlist-action-badge">${escapeHtml(t('playlist.countChannels', { count: p.count }))}</span>
                                    </div>
                                </div>
                                <span class="playlist-desc">${escapeHtml(p.id === 'all' ? t('playlist.allDescription') : (p.id === 'favorites' ? t('playlist.favoritesDescription') : t('playlist.categoryDescription')))}</span>
                            </div>
                        </div>
                    `;
                }).join('');
    
                list.querySelectorAll('[data-playlist-card]').forEach((card, idx) => {
                    card.addEventListener('click', () => {
                        this.modalSelectedPlaylist = card.getAttribute('data-playlist-card');
                        this.playlistModalCursor = idx;
                        this.updatePlaylistModalUI();
                    });
                    card.addEventListener('dblclick', () => {
                        this.modalSelectedPlaylist = card.getAttribute('data-playlist-card');
                        this.confirmPlaylistSelection();
                    });
                });
    
                this.updatePlaylistModalUI();
            },
    
            updatePlaylistModalUI() {
                const cards = Array.from(document.querySelectorAll('[data-playlist-card]'));
                const cursor = typeof this.playlistModalCursor === 'number' ? this.playlistModalCursor : -1;
                cards.forEach((card, idx) => {
                    const id = card.getAttribute('data-playlist-card');
                    const focused = cursor >= 0 ? idx === cursor : id === this.modalSelectedPlaylist;
                    card.classList.toggle('focused', focused);
                });

                const confirm = document.getElementById('btn-confirm-playlist');
                const cancel = document.getElementById('btn-cancel-playlist');
                const close = document.getElementById('btn-close-playlist');
                if (confirm) confirm.classList.toggle('remote-focused', cursor === cards.length);
                if (cancel) cancel.classList.toggle('remote-focused', cursor === cards.length + 1);
                if (close) close.classList.toggle('remote-focused', cursor === cards.length + 2);
    
                const btn = document.getElementById('btn-confirm-playlist');
                if (btn) {
                    const name = this.getPlaylistName(this.modalSelectedPlaylist);
                    btn.innerText = this.modalSelectedPlaylist === this.playlistId
                        ? t('playlist.stayOn', { name: name })
                        : t('playlist.applyName', { name: name });
                }
    
                const focused = document.querySelector('[data-playlist-card].focused');
                if (focused) focused.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            },
    
            movePlaylistModalSelection(delta) {
                const ids = this.playlists.map(p => p.id);
                if (!ids.length) return;
                const total = ids.length + 3; // cards + Aplicar + Cancelar + Fechar
                let cursor = typeof this.playlistModalCursor === 'number' ? this.playlistModalCursor : -1;
                if (cursor < 0) cursor = Math.max(0, ids.indexOf(this.modalSelectedPlaylist));
                cursor = (cursor + delta + total) % total;
                this.playlistModalCursor = cursor;
                if (cursor < ids.length) this.modalSelectedPlaylist = ids[cursor];
                this.updatePlaylistModalUI();
            },

            activatePlaylistModalSelection() {
                const ids = this.playlists.map(p => p.id);
                const cursor = typeof this.playlistModalCursor === 'number' ? this.playlistModalCursor : -1;
                if (cursor === ids.length + 1 || cursor === ids.length + 2) {
                    this.closePlaylistModal();
                    return;
                }
                if (cursor === ids.length) {
                    this.confirmPlaylistSelection();
                    return;
                }
                this.confirmPlaylistSelection();
            },
    
            confirmPlaylistSelection() {
                this.closePlaylistModal();
                this.setPlaylist(this.modalSelectedPlaylist);
            }
    });
})();
