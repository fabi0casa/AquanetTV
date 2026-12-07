/**
 * Aquanet TV - Controlador: playlist "Continuar assistindo" do VOD.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;
    const CONTINUE_ID = 'continue';

    Object.assign(window.RetroTVController.prototype, {
        getVodContinueEntries() {
            const all = this.store.getVodWatch();
            return Object.keys(all)
                .map(key => all[key])
                .filter(entry => entry && !entry.watched && entry.pos > 0 && entry.streamId !== null)
                .sort((a, b) => (b.at || 0) - (a.at || 0));
        },

        getVodCategoryList() {
            const list = this.getVodCategories().slice();
            list.unshift({
                category_id: CONTINUE_ID,
                category_name: t('vod.continue.title'),
                continueCount: this.getVodContinueEntries().length
            });
            return list;
        },

        isVodContinueCategory() {
            return String(this.vodCategoryId) === CONTINUE_ID;
        },

        openVodContinueEntry(key) {
            const entry = this.getVodWatchEntry(key);
            const cfg = this.providerData ? this.providerData.config : null;
            if (!entry || !cfg || entry.streamId === null) return;

            const container = entry.container || 'mp4';
            const url = entry.kind === 'episode'
                ? window.XtreamCodesClient.buildSeriesUrl(cfg.server, cfg.username, cfg.password, entry.streamId, container)
                : window.XtreamCodesClient.buildVodUrl(cfg.server, cfg.username, cfg.password, entry.streamId, container);

            this.openVodPlayer(url, entry.title || t('vod.player.playing'), {
                key: entry.key,
                kind: entry.kind,
                title: entry.title,
                poster: entry.poster,
                seriesName: entry.seriesName,
                season: entry.season,
                episode: entry.episode,
                streamId: entry.streamId,
                container: entry.container
            });
        },

        vodWatchPercent(entry) {
            if (!entry || !entry.dur) return 0;
            return Math.max(0, Math.min(100, Math.round((entry.pos / entry.dur) * 100)));
        },

        vodWatchRemaining(entry) {
            const left = Math.max(0, (entry.dur || 0) - (entry.pos || 0));
            const minutes = Math.max(1, Math.round(left / 60));
            return t('vod.continue.remaining', { minutes: minutes });
        },

        buildVodContinueCardHtml(entry, idx) {
            const focused = this.vodFocusArea === 'grid' && idx === this.vodFocusIndex ? ' focused' : '';
            const poster = entry.poster
                ? `<img src="${escapeHtml(entry.poster)}" alt="" class="vod-poster" loading="lazy" decoding="async">`
                : `<div class="vod-poster-fallback">${escapeHtml(t('vod.card.noPoster'))}</div>`;
            const title = entry.kind === 'episode' && entry.seriesName
                ? `${entry.seriesName} · T${entry.season}E${entry.episode}`
                : (entry.title || t('vod.card.noTitle'));
            const percent = this.vodWatchPercent(entry);

            return `
                    <button type="button" class="vod-card vod-continue-card${focused}" data-vod-continue="${escapeHtml(entry.key)}">
                        ${poster}
                        <span class="vod-continue-bar"><span class="vod-continue-bar-fill" style="width:${percent}%"></span></span>
                        <div class="vod-card-title">${escapeHtml(window.stripEmoji(title))}</div>
                        <div class="vod-card-meta">${escapeHtml(this.vodWatchRemaining(entry))}</div>
                    </button>
                `;
        },

        renderVodContinueGrid(status, grid, navEl) {
            grid.classList.remove('vod-episodes-mode');
            if (navEl) navEl.innerHTML = '';

            const entries = this.getVodContinueEntries();
            if (!entries.length) {
                grid.innerHTML = '';
                status.innerText = t('vod.continue.empty');
                return;
            }

            if (this.vodFocusArea === 'grid' && this.vodFocusIndex >= entries.length) {
                this.vodFocusIndex = Math.max(0, entries.length - 1);
            }
            status.innerText = t('vod.continue.activeCount', { count: entries.length });
            grid.innerHTML = entries.map((entry, idx) => this.buildVodContinueCardHtml(entry, idx)).join('');
            this.updateVodFocus();
        }
    });
})();
