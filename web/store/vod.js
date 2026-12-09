/**
 * Aquanet TV - Progresso de filmes e séries do VOD.
 * Guarda posição, duração e se o título já foi assistido, por chave.
 */
(function () {
    'use strict';

    const { KEYS, read, write } = window.AquanetStoreIO;
    const MAX_ENTRIES = 300;

    // O card do VOD consulta o progresso uma vez por item da grade. Normalizar
    // o histórico fica em cache até a próxima gravação.
    let cache = null;

    function normalize(key, value) {
        // Dados antigos guardavam apenas os segundos assistidos.
        if (typeof value === 'number') {
            return { key, kind: 'movie', pos: Math.max(0, value), dur: 0, watched: false, at: 0 };
        }
        if (!value || typeof value !== 'object') return null;
        return {
            key,
            kind: value.kind === 'episode' ? 'episode' : 'movie',
            title: value.title || '',
            poster: value.poster || '',
            seriesName: value.seriesName || '',
            season: value.season || null,
            episode: value.episode || null,
            streamId: value.streamId === undefined ? null : value.streamId,
            container: value.container || '',
            pos: Math.max(0, Number(value.pos) || 0),
            dur: Math.max(0, Number(value.dur) || 0),
            watched: Boolean(value.watched),
            at: Number(value.at) || 0
        };
    }

    function prune(all) {
        const keys = Object.keys(all);
        if (keys.length <= MAX_ENTRIES) return;
        keys.sort((a, b) => (all[a].at || 0) - (all[b].at || 0));
        keys.slice(0, keys.length - MAX_ENTRIES).forEach(key => { delete all[key]; });
    }

    function load() {
        if (cache) return cache;
        const raw = read(KEYS.vodResume, {});
        const out = {};
        Object.keys(raw || {}).forEach(key => {
            const entry = normalize(key, raw[key]);
            if (entry) out[key] = entry;
        });
        cache = out;
        return cache;
    }

    Object.assign(window.AquanetStore, {
        getVodWatch() {
            return Object.assign({}, load());
        },

        getVodWatchEntry(key) {
            return key ? (load()[key] || null) : null;
        },

        saveVodWatch(key, data) {
            if (!key || !data) return;
            const all = load();
            all[key] = normalize(key, Object.assign({}, all[key] || {}, data, { at: Date.now() }));
            prune(all);
            write(KEYS.vodResume, all);
        },

        removeVodWatch(key) {
            const all = load();
            if (!key || !all[key]) return;
            delete all[key];
            write(KEYS.vodResume, all);
        },

        // Compatibilidade com a API antiga (apenas a posição, em segundos).
        getVodResume() {
            const all = this.getVodWatch();
            const out = {};
            Object.keys(all).forEach(key => { out[key] = all[key].pos; });
            return out;
        },

        saveVodResume(key, seconds) {
            this.saveVodWatch(key, { pos: Math.max(0, Number(seconds) || 0) });
        }
    });
})();
