/**
 * Aquanet TV - Controlador: vod-modal.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            bindVodModal() {
                if (!this.modalVod) return;
    
                const closeBtn = document.getElementById('btn-close-vod');
                if (closeBtn) closeBtn.addEventListener('click', () => this.closeVod());
    
                const closePlayerBtn = document.getElementById('btn-close-vod-player');
                if (closePlayerBtn) closePlayerBtn.addEventListener('click', () => this.closeVodPlayer());
    
                document.querySelectorAll('[data-vod-player]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const action = btn.getAttribute('data-vod-player');
                        if (action === 'play') this.toggleVodPlayback();
                        else if (action === 'rewind') this.seekVod(-10);
                        else if (action === 'forward') this.seekVod(10);
                        else if (action === 'back') this.closeVodPlayer();
                    });
                });
    
                document.querySelectorAll('.vod-tab-btn').forEach(btn => {
                    btn.addEventListener('click', () => this.setVodTab(btn.getAttribute('data-vod-tab')));
                });
    
                const searchInput = document.getElementById('vod-search-input');
                if (searchInput) {
                    searchInput.addEventListener('input', () => {
                        const wrap = document.getElementById('vod-search');
                        if (wrap) wrap.classList.toggle('has-query', Boolean(searchInput.value.trim()));
                        this.vodSearch = searchInput.value;
                        this.vodSearchError = '';
                        this.vodPage = 0;
                        this.vodFocusIndex = 0;
                        clearTimeout(this.vodSearchTimer);
                        this.vodSearchTimer = setTimeout(() => {
                            this.applyVodSearch();
                            this.ensureVodSearchIndex();
                        }, 200);
                    });
                    searchInput.addEventListener('keydown', (e) => {
                        if (e.key === 'Escape') {
                            e.preventDefault();
                            this.clearVodSearch();
                            searchInput.blur();
                        }
                    });
                }
    
                const searchClear = document.getElementById('vod-search-clear');
                if (searchClear) {
                    searchClear.addEventListener('click', () => {
                        this.clearVodSearch();
                        if (searchInput) searchInput.focus();
                    });
                }
    
                const grid = document.getElementById('vod-grid');
                if (grid) {
                    grid.addEventListener('error', (e) => {
                        const img = e.target;
                        if (img && img.tagName === 'IMG' && img.classList.contains('vod-poster')) {
                            const fallback = document.createElement('div');
                            fallback.className = 'vod-poster-fallback';
                            fallback.innerText = window.AquanetI18n.t('vod.card.noPoster');
                            if (img.parentNode) img.parentNode.replaceChild(fallback, img);
                        }
                    }, true);
    
                    grid.addEventListener('click', (e) => {
                        const continueCard = e.target.closest('[data-vod-continue]');
                        if (continueCard) {
                            this.openVodContinueEntry(continueCard.getAttribute('data-vod-continue'));
                            return;
                        }
                        const card = e.target.closest('[data-vod-movie]');
                        if (card) {
                            this.openVodItem('movie', Number(card.getAttribute('data-vod-movie')));
                            return;
                        }
                        const series = e.target.closest('[data-vod-series]');
                        if (series) {
                            this.openVodItem('series', Number(series.getAttribute('data-vod-series')));
                            return;
                        }
                        const episode = e.target.closest('[data-vod-episode]');
                        if (episode) {
                            this.openVodItem('episode', Number(episode.getAttribute('data-vod-episode')));
                        }
                    });
                }
    
                const cats = document.getElementById('vod-categories');
                if (cats) {
                    cats.addEventListener('click', (e) => {
                        const btn = e.target.closest('[data-vod-category]');
                        if (!btn) return;
                        this.selectVodCategory(btn.getAttribute('data-vod-category'));
                    });
                }
    
                const pageNav = document.getElementById('vod-page-nav');
                if (pageNav) {
                    pageNav.addEventListener('click', (e) => {
                        const btn = e.target.closest('[data-vod-page]');
                        if (!btn || btn.disabled) return;
                        this.changeVodPage(btn.getAttribute('data-vod-page') === 'next' ? 1 : -1);
                    });
                }

                this.bindVodNextOverlay();
            }
    });
})();
