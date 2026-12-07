/**
 * Aquanet TV - Controlador: normalização dos episódios de uma série.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        toVodEpisodeList(value) {
            if (Array.isArray(value)) return value;
            if (value && typeof value === 'object') return Object.keys(value).map(key => value[key]);
            return [];
        },

        parseSeriesEpisodes(info) {
            if (!info) return [];

            const episodes = [];
            const add = (ep, seasonKey) => {
                if (!ep || ep.id === undefined || ep.id === null) return;
                episodes.push({
                    id: ep.id,
                    title: ep.title || t('vod.episode') + ' ' + (ep.episode_num || ''),
                    number: Number(ep.episode_num) || episodes.length + 1,
                    season: Number(ep.season) || Number(seasonKey) || 1,
                    container: ep.container_extension || 'mp4'
                });
            };

            // Formato canônico do Xtream: `episodes` na raiz, temporada -> lista.
            if (info.episodes && typeof info.episodes === 'object' && !Array.isArray(info.episodes)) {
                Object.keys(info.episodes).forEach(key => {
                    this.toVodEpisodeList(info.episodes[key]).forEach(ep => add(ep, key));
                });
            }

            // Alguns painéis só devolvem `seasons`, com `episodes` como objeto
            // (mapa episódio -> dados) em vez de lista.
            if (!episodes.length) {
                this.toVodEpisodeList(info.seasons).forEach(season => {
                    if (!season) return;
                    const seasonNumber = season.season_number !== undefined ? season.season_number : season.season;
                    this.toVodEpisodeList(season.episodes).forEach(ep => add(ep, seasonNumber));
                });
            }

            episodes.sort((a, b) => (a.season - b.season) || (a.number - b.number));
            return episodes;
        }
    });
})();
