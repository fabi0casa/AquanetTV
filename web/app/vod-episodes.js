/**
 * Aquanet TV - Controlador: lista de episódios de uma série.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
        buildVodSeriesBannerHtml() {
            const series = this.vodSeries;
            if (!series) return '';

            const title = escapeHtml(window.stripEmoji(series.name || 'Série'));
            const poster = series.cover ? escapeHtml(series.cover) : '';
            const seasons = new Set(this.vodEpisodes.map(ep => ep.season)).size;
            const total = this.vodEpisodes.length;
            const meta = [];
            if (seasons) meta.push(`${seasons} temporada${seasons > 1 ? 's' : ''}`);
            if (total) meta.push(`${total} episódio${total > 1 ? 's' : ''}`);
            if (series.releaseDate) meta.push(String(series.releaseDate).slice(0, 4));
            const plot = series.plot ? escapeHtml(window.stripEmoji(series.plot)) : '';
            const art = poster
                ? `<img class="vod-series-banner-bg" src="${poster}" alt="" aria-hidden="true" loading="lazy" decoding="async">
                   <img class="vod-series-banner-poster" src="${poster}" alt="" loading="lazy" decoding="async">`
                : '<div class="vod-series-banner-poster vod-series-banner-noart">SEM POSTER</div>';

            return `
                <div class="vod-series-banner">
                    ${art}
                    <div class="vod-series-banner-info">
                        <span class="vod-series-banner-badge">SÉRIE</span>
                        <div class="vod-series-banner-title">${title}</div>
                        ${meta.length ? `<div class="vod-series-banner-meta">${escapeHtml(meta.join(' · '))}</div>` : ''}
                        ${plot ? `<p class="vod-series-banner-plot">${plot}</p>` : ''}
                    </div>
                </div>
            `;
        },

        buildVodSeasonHtml(seasons) {
            return seasons.map(season => `
                <section class="vod-season">
                    <h4 class="vod-season-title">Temporada ${escapeHtml(season.number)}</h4>
                    <div class="vod-season-list">
                        ${season.items.map(({ ep, idx }) => {
                            const focused = this.vodFocusArea === 'grid' && idx === this.vodFocusIndex ? ' focused' : '';
                            const watched = this.isVodWatched(`episode:${ep.id}`);
                            return `
                                <button type="button" class="vod-episode-btn${focused}${watched ? ' vod-episode-watched' : ''}" data-vod-episode="${idx}">
                                    <span class="vod-episode-num">T${ep.season}E${ep.number}</span>
                                    <span class="vod-episode-name">${escapeHtml(window.stripEmoji(ep.title || 'Episódio'))}</span>
                                    ${watched ? '<span class="vod-watch-tag">Assistido</span>' : ''}
                                </button>
                            `;
                        }).join('')}
                    </div>
                </section>
            `).join('');
        },

        renderVodEpisodes(status, grid) {
            grid.classList.add('vod-episodes-mode');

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
            const banner = this.buildVodSeriesBannerHtml();
            status.innerText = series ? `${window.stripEmoji(series.name || 'Série')} - selecione um episódio` : 'Série';

            if (this.vodEpisodesLoading) {
                grid.innerHTML = banner;
                status.innerText = 'Carregando episódios...';
                return;
            }

            if (!this.vodEpisodes.length) {
                grid.innerHTML = banner;
                status.innerText = 'Nenhum episódio disponível para esta série.';
                return;
            }

            const seasons = [];
            this.vodEpisodes.forEach((ep, idx) => {
                let season = seasons.find(item => item.number === ep.season);
                if (!season) {
                    season = { number: ep.season, items: [] };
                    seasons.push(season);
                }
                season.items.push({ ep, idx });
            });

            grid.innerHTML = `${banner}<div class="vod-episodes">${this.buildVodSeasonHtml(seasons)}</div>`;

            this.updateVodFocus();
        }
    });
})();
