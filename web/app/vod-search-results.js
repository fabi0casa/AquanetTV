/**
 * Aquanet TV - Controlador: lista de resultados da pesquisa VOD.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        renderVodSearchResults(status, grid, navEl, isMovie) {
            const query = String(this.vodSearch || '').trim();

            if (this.vodSearchLoading === this.vodTab) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'Carregando catálogo do provedor para a pesquisa...';
                return;
            }

            if (this.vodSearchError) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = `Erro na pesquisa: ${this.vodSearchError}`;
                return;
            }

            if (!Array.isArray(this.getVodSearchIndexItems()) || !this.getVodSearchIndexItems().length) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'Carregando catálogo do provedor para a pesquisa...';
                return;
            }

            const results = this.vodSearchResults || [];
            if (!results.length) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = `Nenhum ${isMovie ? 'filme' : 'série'} encontrado para "${query}".`;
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
                ? (isMovie ? 'filme encontrado' : 'série encontrada')
                : (isMovie ? 'filmes encontrados' : 'séries encontradas');
            status.innerText = `${results.length} ${foundLabel} • Página ${this.vodPage + 1} de ${pageCount}` +
                (pageCount > 1 ? ' • use CH+ / CH- para trocar de página' : '');

            grid.innerHTML = items.map((item, idx) => this.buildVodCardHtml(item, idx, isMovie)).join('');

            if (navEl) {
                if (pageCount > 1) {
                    navEl.innerHTML = `
                        <button type="button" class="vod-page-btn" data-vod-page="prev" ${this.vodPage === 0 ? 'disabled' : ''}>◀ Anterior</button>
                        <span class="vod-page-label">Página ${this.vodPage + 1} / ${pageCount}</span>
                        <button type="button" class="vod-page-btn" data-vod-page="next" ${this.vodPage === pageCount - 1 ? 'disabled' : ''}>Próxima ▶</button>
                    `;
                } else {
                    navEl.innerHTML = '';
                }
            }

            this.updateVodFocus();
        }
    });
})();
