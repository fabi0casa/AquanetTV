/**
 * Aquanet TV - Controlador: lista de episódios de uma série.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
        renderVodEpisodes(status, grid) {
            const catsEl = document.getElementById('vod-categories');
            if (catsEl) {
                catsEl.innerHTML = '<button type="button" class="vod-category-btn active" data-vod-series-back="1">Voltar às séries</button>';
                const back = catsEl.querySelector('[data-vod-series-back]');
                if (back) {
                    back.addEventListener('click', () => {
                        this.vodView = 'list';
                        this.renderVod();
                    });
                }
            }

            const series = this.vodSeries;
            status.innerText = series ? `${window.stripEmoji(series.name || 'Série')} - selecione um episódio` : 'Série';

            if (this.vodEpisodesLoading) {
                grid.innerHTML = '';
                status.innerText = 'Carregando episódios...';
                return;
            }

            if (!this.vodEpisodes.length) {
                grid.innerHTML = '';
                status.innerText = 'Nenhum episódio disponível para esta série.';
                return;
            }

            grid.innerHTML = this.vodEpisodes.map((ep, idx) => {
                const focused = this.vodFocusArea === 'grid' && idx === this.vodFocusIndex ? ' focused' : '';
                return `
                    <button type="button" class="vod-episode-btn${focused}" data-vod-episode="${idx}">
                        <span class="vod-episode-num">T${ep.season}E${ep.number}</span>
                        <span>${escapeHtml(window.stripEmoji(ep.title || 'Episódio'))}</span>
                    </button>
                `;
            }).join('');

            this.updateVodFocus();
        }
    });
})();
