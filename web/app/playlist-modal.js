/**
 * Aquanet TV - Controlador: playlist-modal.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;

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
                                        ${isCurrent ? '<span class="playlist-current-tag">NO AR</span>' : ''}
                                        <span class="playlist-action-badge">${p.count} CANAIS</span>
                                    </div>
                                </div>
                                <span class="playlist-desc">${p.id === 'all' ? 'Todos os canais do provedor' : (p.id === 'favorites' ? 'Canais marcados com o botão Amarelo' : 'Categoria fornecida pelo provedor')}</span>
                            </div>
                        </div>
                    `;
                }).join('');
    
                list.querySelectorAll('[data-playlist-card]').forEach(card => {
                    card.addEventListener('click', () => {
                        this.modalSelectedPlaylist = card.getAttribute('data-playlist-card');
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
                document.querySelectorAll('[data-playlist-card]').forEach(card => {
                    const id = card.getAttribute('data-playlist-card');
                    card.classList.toggle('focused', id === this.modalSelectedPlaylist);
                });
    
                const btn = document.getElementById('btn-confirm-playlist');
                if (btn) {
                    const name = this.getPlaylistName(this.modalSelectedPlaylist);
                    btn.innerText = this.modalSelectedPlaylist === this.playlistId
                        ? `Permanecer em ${name}`
                        : `Aplicar ${name}`;
                }
    
                const focused = document.querySelector('[data-playlist-card].focused');
                if (focused) focused.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            },
    
            movePlaylistModalSelection(delta) {
                const ids = this.playlists.map(p => p.id);
                let idx = ids.indexOf(this.modalSelectedPlaylist);
                if (idx === -1) idx = 0;
                idx = (idx + delta + ids.length) % ids.length;
                this.modalSelectedPlaylist = ids[idx];
                this.updatePlaylistModalUI();
            },
    
            confirmPlaylistSelection() {
                this.closePlaylistModal();
                this.setPlaylist(this.modalSelectedPlaylist);
            }
    });
})();
