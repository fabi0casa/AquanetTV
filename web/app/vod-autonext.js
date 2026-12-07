/**
 * Aquanet TV - Controlador: próximo episódio automático ao terminar um episódio.
 */
(function () {
    'use strict';

    const COUNTDOWN_SECONDS = 5;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        bindVodNextOverlay() {
            const play = document.getElementById('btn-vod-next-play');
            const cancel = document.getElementById('btn-vod-next-cancel');
            if (play) play.addEventListener('click', () => this.playVodNextEpisode());
            if (cancel) cancel.addEventListener('click', () => this.cancelVodNextEpisode());
        },

        handleVodNextAction(action) {
            if (!this.vodNextActive) return false;
            if (action === 'ok' || action === 'play_pause') this.playVodNextEpisode();
            else if (action === 'back' || action === 'blue') this.cancelVodNextEpisode();
            return true;
        },

        getVodNextEpisodeIndex(index) {
            const current = typeof index === 'number' ? index : -1;
            if (current < 0 || !this.vodEpisodes || this.vodEpisodes.length <= current + 1) return -1;
            return current + 1;
        },

        handleVodEnded() {
            const meta = this.vodPlayingMeta;
            if (meta) this.markVodWatched(meta);

            const nextIndex = meta && meta.kind === 'episode' ? this.getVodNextEpisodeIndex(meta.index) : -1;
            if (nextIndex !== -1) {
                this.showVodNextOverlay(nextIndex);
                return;
            }
            this.closeVodPlayer();
        },

        showVodNextOverlay(nextIndex) {
            const next = this.vodEpisodes[nextIndex];
            const overlay = document.getElementById('vod-next-overlay');
            if (!overlay || !next) {
                this.closeVodPlayer();
                return;
            }

            const seriesName = this.vodSeries ? window.stripEmoji(this.vodSeries.name || '') : '';
            const episodeLabel = `T${next.season}E${next.number} · ${window.stripEmoji(next.title || t('vod.episode'))}`;
            const titleEl = document.getElementById('vod-next-title');
            if (titleEl) titleEl.innerText = seriesName
                ? t('vod.player.nextTitle', { series: seriesName, episode: episodeLabel })
                : episodeLabel;

            this.vodNextActive = true;
            this.vodNextIndex = nextIndex;
            overlay.classList.remove('hidden');
            this.startVodNextCountdown();
        },

        startVodNextCountdown() {
            clearInterval(this.vodNextTimer);
            this.vodNextRemaining = COUNTDOWN_SECONDS;
            this.renderVodNextCountdown();
            this.vodNextTimer = setInterval(() => {
                this.vodNextRemaining -= 1;
                if (this.vodNextRemaining <= 0) {
                    this.playVodNextEpisode();
                    return;
                }
                this.renderVodNextCountdown();
            }, 1000);
        },

        renderVodNextCountdown() {
            const remaining = Math.max(0, this.vodNextRemaining || 0);
            const count = document.getElementById('vod-next-count');
            if (count) count.innerText = String(remaining);
            const fill = document.getElementById('vod-next-track-fill');
            if (fill) fill.style.width = `${(remaining / COUNTDOWN_SECONDS) * 100}%`;
        },

        playVodNextEpisode() {
            const index = this.vodNextIndex;
            this.hideVodNextOverlay();
            if (typeof index === 'number' && index >= 0 && this.vodEpisodes[index]) {
                this.openVodItem('episode', index);
                return;
            }
            this.closeVodPlayer();
        },

        cancelVodNextEpisode() {
            this.hideVodNextOverlay();
            this.closeVodPlayer();
        },

        hideVodNextOverlay() {
            clearInterval(this.vodNextTimer);
            this.vodNextTimer = null;
            this.vodNextActive = false;
            this.vodNextIndex = -1;
            this.vodNextRemaining = 0;
            const overlay = document.getElementById('vod-next-overlay');
            if (overlay) overlay.classList.add('hidden');
        }
    });
})();
