/**
 * Aquanet TV - Controlador: lista de episódios de uma série.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        buildVodSeriesBannerHtml() {
            const series = this.vodSeries;
            if (!series) return '';

            const title = escapeHtml(window.stripEmoji(series.name || t('vod.series')));
            const poster = series.cover ? escapeHtml(series.cover) : '';
            const seasons = new Set(this.vodEpisodes.map(ep => ep.season)).size;
            const total = this.vodEpisodes.length;
            const meta = [];
            if (seasons) meta.push(t('vod.series.seasons', { count: seasons }));
            if (total) meta.push(t('vod.series.episodes', { count: total }));
            if (series.releaseDate) meta.push(String(series.releaseDate).slice(0, 4));
            const plot = series.plot ? escapeHtml(window.stripEmoji(series.plot)) : '';
            const art = poster
                ? `<img class="vod-series-banner-bg" src="${poster}" alt="" aria-hidden="true" loading="lazy" decoding="async">
                   <img class="vod-series-banner-poster" src="${poster}" alt="" loading="lazy" decoding="async">`
                : `<div class="vod-series-banner-poster vod-series-banner-noart">${escapeHtml(t('vod.card.noPoster'))}</div>`;

            return `
                <div class="vod-series-banner">
                    ${art}
                    <div class="vod-series-banner-info">
                        <span class="vod-series-banner-badge">${escapeHtml(t('vod.series').toUpperCase())}</span>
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
                    <h4 class="vod-season-title">${escapeHtml(t('vod.season', { number: season.number }))}</h4>
                    <div class="vod-season-list">
                        ${season.items.map(({ ep, idx }) => {
                            const focused = this.vodFocusArea === 'grid' && idx === this.vodFocusIndex ? ' focused' : '';
                            const watched = this.isVodWatched(`episode:${ep.id}`);
                            return `
                                <button type="button" class="vod-episode-btn${focused}${watched ? ' vod-episode-watched' : ''}" data-vod-episode="${idx}">
                                    <span class="vod-episode-num">T${ep.season}E${ep.number}</span>
                                    <span class="vod-episode-name">${escapeHtml(window.stripEmoji(ep.title || t('vod.episode')))}</span>
                                    ${watched ? `<span class="vod-watch-tag">${escapeHtml(t('vod.card.watched'))}</span>` : ''}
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
                catsEl.innerHTML = `<button type="button" class="vod-category-btn active" data-vod-series-back="1">${escapeHtml(t('vod.seriesBack'))}</button>`;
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
            status.innerText = series
                ? `${window.stripEmoji(series.name || t('vod.series'))} - ${t('vod.episodesSelect')}`
                : t('vod.series');

            if (this.vodEpisodesLoading) {
                grid.innerHTML = banner;
                status.innerText = t('vod.loadingEpisodes');
                return;
            }

            if (!this.vodEpisodes.length) {
                grid.innerHTML = banner;
                status.innerText = t('vod.noEpisodes');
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
