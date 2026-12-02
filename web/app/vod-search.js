/**
 * Aquanet TV - Controlador: pesquisa do catálogo VOD.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        normalizeSearchText(value) {
            return String(value === undefined || value === null ? '' : value)
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '');
        },

        getVodSearchIndexItems() {
            if (!this.vod.searchIndex) this.vod.searchIndex = { movie: null, series: null };
            const bucket = this.vod.searchIndex[this.vodTab];
            return Array.isArray(bucket) ? bucket : [];
        },

        applyVodSearch() {
            const query = this.normalizeSearchText(this.vodSearch).trim();
            if (!query) {
                this.vodSearchResults = [];
                this.vodPage = 0;
                this.renderVod();
                return;
            }
            this.vodSearchResults = this.getVodSearchIndexItems().filter(item => {
                if (!item) return false;
                return this.normalizeSearchText(item.name || item.title || '').includes(query);
            });
            this.vodPage = 0;
            this.vodFocusIndex = 0;
            this.vodFocusArea = 'grid';
            this.renderVod();
        },

        clearVodSearch(silent) {
            const hadSearch = Boolean(String(this.vodSearch || '').trim());
            this.vodSearch = '';
            this.vodSearchResults = [];
            this.vodSearchError = '';
            this.vodPage = 0;
            const input = document.getElementById('vod-search-input');
            if (input) input.value = '';
            const wrap = document.getElementById('vod-search');
            if (wrap) wrap.classList.remove('has-query');
            if (!silent && hadSearch) this.renderVod();
        }
    });
})();
