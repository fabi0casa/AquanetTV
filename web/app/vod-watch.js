/**
 * Aquanet TV - Controlador: progresso salvo de filmes e episódios.
 */
(function () {
    'use strict';

    const SAVE_INTERVAL_MS = 5000;
    const RESUME_MIN_SECONDS = 15;
    const WATCHED_RATIO = 0.95;

    function videoTimes(video) {
        if (!video) return null;
        const duration = isFinite(video.duration) ? video.duration : 0;
        const current = isFinite(video.currentTime) ? video.currentTime : 0;
        if (!duration) return null;
        return { duration, current };
    }

    Object.assign(window.RetroTVController.prototype, {
        getVodWatchEntry(key) {
            if (!key) return null;
            return this.store.getVodWatch()[key] || null;
        },

        isVodWatched(key) {
            const entry = this.getVodWatchEntry(key);
            return Boolean(entry && entry.watched);
        },

        resumeVodPosition() {
            const meta = this.vodPlayingMeta;
            const entry = this.getVodWatchEntry(meta && meta.key);
            const video = this.vodVideo;
            const times = videoTimes(video);
            if (!entry || entry.watched || !times) return;
            if (entry.pos < RESUME_MIN_SECONDS || entry.pos > times.duration - RESUME_MIN_SECONDS) return;
            try { video.currentTime = entry.pos; } catch (e) {}
            this.updateVodProgress();
        },

        trackVodWatchProgress() {
            const meta = this.vodPlayingMeta;
            const times = videoTimes(this.vodVideo);
            if (!meta || !meta.key || !times || times.current < RESUME_MIN_SECONDS) return;

            const now = Date.now();
            if (this.vodWatchSavedAt && now - this.vodWatchSavedAt < SAVE_INTERVAL_MS) return;
            this.vodWatchSavedAt = now;

            this.store.saveVodWatch(meta.key, {
                kind: meta.kind,
                title: meta.title,
                poster: meta.poster,
                seriesName: meta.seriesName,
                season: meta.season,
                episode: meta.episode,
                streamId: meta.streamId,
                container: meta.container,
                pos: times.current,
                dur: times.duration,
                watched: times.current / times.duration >= WATCHED_RATIO
            });
        },

        saveVodWatchNow() {
            if (!this.vodPlayingMeta) return;
            this.vodWatchSavedAt = 0;
            this.trackVodWatchProgress();
        },

        markVodWatched(meta) {
            if (!meta || !meta.key) return;
            this.store.saveVodWatch(meta.key, {
                kind: meta.kind,
                title: meta.title,
                poster: meta.poster,
                seriesName: meta.seriesName,
                season: meta.season,
                episode: meta.episode,
                streamId: meta.streamId,
                container: meta.container,
                pos: 0,
                dur: 0,
                watched: true
            });
        }
    });
})();
