/**
 * Aquanet TV - Controlador: grade de filmes/séries e paginação do VOD.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        renderVodGrid(status, grid, navEl, categories) {
            const isMovie = this.vodTab === 'movie';
            const all = this.getVodAllItems();
            const loadingCurrent = this.vodLoadingCat === `${this.vodTab}:${String(this.vodCategoryId)}`;

            const query = String(this.vodSearch || '').trim();
            if (query) {
                this.renderVodSearchResults(status, grid, navEl, isMovie);
                return;
            }

            if (this.isVodContinueCategory()) {
                this.renderVodContinueGrid(status, grid, navEl);
                return;
            }

            if (loadingCurrent) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = t('vod.status.loadingItems');
                return;
            }

            if (this.vodItemsError) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = t('vod.status.itemsError', { error: this.vodItemsError });
                return;
            }

            if (!all.length) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = isMovie ? t('vod.status.noMovies') : t('vod.status.noSeries');
                return;
            }

            const pageCount = this.getVodPageCount();
            if (this.vodPage >= pageCount) this.vodPage = pageCount - 1;
            if (this.vodPage < 0) this.vodPage = 0;

            const items = this.getVodItems();
            if (this.vodFocusArea === 'grid' && this.vodFocusIndex >= items.length) {
                this.vodFocusIndex = Math.max(0, items.length - 1);
            }
            if (this.vodFocusArea === 'categories' && this.vodFocusIndex >= categories.length) {
                this.vodFocusIndex = Math.max(0, categories.length - 1);
            }
            status.innerText = t(isMovie
                ? (all.length === 1 ? 'vod.status.moviePage' : 'vod.status.moviesPage')
                : (all.length === 1 ? 'vod.status.seriesOnePage' : 'vod.status.seriesPage'),
                { count: all.length, page: this.vodPage + 1, pages: pageCount }) +
                (pageCount > 1 ? t('vod.status.pageHint') : '');

            grid.innerHTML = items.map((item, idx) => this.buildVodCardHtml(item, idx, isMovie)).join('');

            if (navEl) {
                if (pageCount > 1) {
                    navEl.innerHTML = `
                        <button type="button" class="vod-page-btn" data-vod-page="prev" ${this.vodPage === 0 ? 'disabled' : ''}>${escapeHtml(t('vod.page.prev'))}</button>
                        <span class="vod-page-label">${escapeHtml(t('vod.page.label', { page: this.vodPage + 1, pages: pageCount }))}</span>
                        <button type="button" class="vod-page-btn" data-vod-page="next" ${this.vodPage === pageCount - 1 ? 'disabled' : ''}>${escapeHtml(t('vod.page.next'))}</button>
                    `;
                } else {
                    navEl.innerHTML = '';
                }
            }

            this.updateVodFocus();
        }
    });
})();
