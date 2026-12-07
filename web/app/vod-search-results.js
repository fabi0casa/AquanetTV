/**
 * Aquanet TV - Controlador: lista de resultados da pesquisa VOD.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        renderVodSearchResults(status, grid, navEl, isMovie) {
            const query = String(this.vodSearch || '').trim();

            if (this.vodSearchLoading === this.vodTab) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = t('vod.search.loading');
                return;
            }

            if (this.vodSearchError) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = t('vod.search.error', { error: this.vodSearchError });
                return;
            }

            if (!Array.isArray(this.getVodSearchIndexItems()) || !this.getVodSearchIndexItems().length) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = t('vod.search.loading');
                return;
            }

            const results = this.vodSearchResults || [];
            if (!results.length) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = t('vod.search.empty', { query: query });
                return;
            }

            const pageCount = this.getVodPageCount();
            if (this.vodPage >= pageCount) this.vodPage = pageCount - 1;
            if (this.vodPage < 0) this.vodPage = 0;

            const items = this.getVodItems();
            if (this.vodFocusArea === 'grid' && this.vodFocusIndex >= items.length) {
                this.vodFocusIndex = Math.max(0, items.length - 1);
            }

            const foundLabel = results.length === 1
                ? (isMovie ? t('vod.search.foundMovie') : t('vod.search.foundSeries'))
                : (isMovie ? t('vod.search.foundMovies') : t('vod.search.foundSeriesPlural'));
            status.innerText = `${results.length} ${foundLabel} • ${t('vod.status.page', { page: this.vodPage + 1, pages: pageCount })}` +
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
