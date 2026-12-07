/**
 * Aquanet TV - Controlador: HTML de um card do catálogo VOD.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        buildVodCardHtml(item, idx, isMovie) {
            const focused = this.vodFocusArea === 'grid' && idx === this.vodFocusIndex ? ' focused' : '';
            const title = window.stripEmoji(item.name || item.title || t('vod.card.noTitle'));
            const poster = isMovie ? (item.stream_icon || '') : (item.cover || '');
            const posterHtml = poster
                ? `<img src="${escapeHtml(poster)}" alt="" class="vod-poster" loading="lazy" decoding="async">`
                : `<div class="vod-poster-fallback">${escapeHtml(t('vod.card.noPoster'))}</div>`;
            const meta = isMovie
                ? (item.rating && Number(item.rating) > 0 ? t('vod.card.rating', { rating: item.rating }) : '')
                : (item.releaseDate ? String(item.releaseDate).slice(0, 4) : '');
            const watched = isMovie && item.stream_id !== undefined ? this.isVodWatched(`movie:${item.stream_id}`) : false;
            return `
                    <button type="button" class="vod-card${focused}${watched ? ' vod-card-watched' : ''}" ${isMovie ? `data-vod-movie="${idx}"` : `data-vod-series="${idx}"`}>
                        ${posterHtml}
                        ${watched ? `<span class="vod-watch-badge">${escapeHtml(t('vod.card.watched'))}</span>` : ''}
                        <div class="vod-card-title">${escapeHtml(title)}</div>
                        ${meta ? `<div class="vod-card-meta">${escapeHtml(meta)}</div>` : ''}
                    </button>
                `;
        }
    });
})();
