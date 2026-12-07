/**
 * Aquanet TV - Controlador: vod-play.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            openVodItem(type, index) {
                if (type === 'movie') {
                    const movie = this.getVodItems()[index];
                    if (!movie) return;
                    const cfg = this.providerData ? this.providerData.config : null;
                    if (!cfg) return;
                    const url = window.XtreamCodesClient.buildVodUrl(
                        cfg.server, cfg.username, cfg.password,
                        movie.stream_id, movie.container_extension || 'mp4'
                    );
                    const title = window.stripEmoji(movie.name || t('common.movie'));
                    this.openVodPlayer(url, title, {
                        key: `movie:${movie.stream_id}`,
                        kind: 'movie',
                        title,
                        poster: movie.stream_icon || '',
                        streamId: movie.stream_id,
                        container: movie.container_extension || 'mp4'
                    });
                    return;
                }
    
                if (type === 'series') {
                    const series = this.getVodItems()[index];
                    if (!series) return;
                    this.openSeries(series);
                    return;
                }
    
                if (type === 'episode') {
                    const ep = this.vodEpisodes[index];
                    if (!ep) return;
                    const cfg = this.providerData ? this.providerData.config : null;
                    if (!cfg) return;
                    const url = window.XtreamCodesClient.buildSeriesUrl(
                        cfg.server, cfg.username, cfg.password,
                        ep.id, ep.container || 'mp4'
                    );
                    const series = this.vodSeries;
                    const seriesName = series ? window.stripEmoji(series.name || t('vod.series')) : t('vod.series');
                    const title = `${seriesName} - T${ep.season}E${ep.number}`;
                    this.openVodPlayer(url, title, {
                        key: `episode:${ep.id}`,
                        kind: 'episode',
                        title,
                        poster: series && series.cover ? series.cover : '',
                        seriesName,
                        season: ep.season,
                        episode: ep.number,
                        streamId: ep.id,
                        container: ep.container || 'mp4',
                        index
                    });
                }
            },
    
            async openSeries(series) {
                this.vodSeries = series;
                this.vodView = 'episodes';
                this.vodEpisodes = [];
                this.vodEpisodesLoading = true;
                this.vodFocusArea = 'grid';
                this.vodFocusIndex = 0;
                this.renderVod();
    
                const cfg = this.providerData ? this.providerData.config : null;
                if (!cfg) return;
    
                try {
                    const info = await window.XtreamCodesClient.getSeriesInfo(cfg.server, cfg.username, cfg.password, series.series_id);
                    this.vodEpisodes = this.parseSeriesEpisodes(info);
                } catch (e) {
                    console.warn('[VOD] Falha ao carregar episódios:', e);
                }
    
                this.vodEpisodesLoading = false;
                this.renderVod();
            }
    });
})();
