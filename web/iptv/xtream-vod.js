/**
 * Aquanet TV - Cliente Xtream Codes: VOD, séries e EPG.
 */
Object.assign(XtreamCodesClient, {
    async getVodStreams(server, username, password, categoryId) {
        const extra = categoryId ? `category_id=${encodeURIComponent(categoryId)}` : '';
        const data = await AquanetHttp.json(this.apiUrl(server, username, password, 'get_vod_streams', extra));
        return Array.isArray(data) ? data : [];
    },

    async getSeriesCategories(server, username, password) {
        try {
            const data = await AquanetHttp.json(this.apiUrl(server, username, password, 'get_series_categories'));
            return Array.isArray(data) ? data : [];
        } catch (e) {
            console.warn('[Xtream] Falha ao carregar categorias de séries:', e);
            return [];
        }
    },

    async getSeries(server, username, password, categoryId) {
        const extra = categoryId ? `category_id=${encodeURIComponent(categoryId)}` : '';
        const data = await AquanetHttp.json(this.apiUrl(server, username, password, 'get_series', extra));
        return Array.isArray(data) ? data : [];
    },

    async getSeriesInfo(server, username, password, seriesId) {
        const data = await AquanetHttp.json(
            this.apiUrl(server, username, password, 'get_series_info', `series_id=${encodeURIComponent(seriesId)}`)
        );
        return data || {};
    },

    decodeEpgText(value) {
        if (!value) return '';
        const raw = String(value);
        // Xtream costuma enviar título/descrição do EPG em base64.
        if (/^[A-Za-z0-9+/=\s]+$/.test(raw) && raw.length > 8) {
            try {
                const binary = atob(raw.replace(/\s+/g, ''));
                if (typeof TextDecoder !== 'undefined') {
                    const bytes = new Uint8Array(binary.length);
                    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                    const decoded = new TextDecoder('utf-8').decode(bytes);
                    if (decoded && /[a-zA-ZÀ-ÿ0-9]/.test(decoded)) return decoded;
                }
                if (binary && /[a-zA-ZÀ-ÿ0-9]/.test(binary)) return binary;
            } catch (e) {}
        }
        return raw;
    },

    async getShortEpg(server, username, password, streamId) {
        if (this.isEpgThrottled()) return [];
        try {
            const data = await AquanetHttp.json(
                this.apiUrl(server, username, password, 'get_short_epg', `stream_id=${encodeURIComponent(streamId)}&limit=24`),
                { timeout: 15000 }
            );
            const listings = data && Array.isArray(data.epg_listings) ? data.epg_listings : [];
            return listings.map(item => {
                let start = null;
                let stop = null;
                if (item.start_timestamp) start = new Date(Number(item.start_timestamp) * 1000);
                else if (item.start) start = new Date(String(item.start).replace(' ', 'T'));
                if (item.stop_timestamp) stop = new Date(Number(item.stop_timestamp) * 1000);
                else if (item.end) stop = new Date(String(item.end).replace(' ', 'T'));

                const startIso = start && !isNaN(start.getTime()) ? start.toISOString() : null;
                const stopIso = stop && !isNaN(stop.getTime()) ? stop.toISOString() : null;
                if (!startIso || !stopIso) return null;

                return {
                    title: this.decodeEpgText(item.title),
                    description: this.decodeEpgText(item.description),
                    start: startIso,
                    stop: stopIso
                };
            }).filter(Boolean);
        } catch (e) {
            if (/HTTP\s*429/i.test(String(e && e.message))) {
                epgBloqueadoAte = Date.now() + EPG_COOLDOWN_MS;
                console.warn('[Xtream] EPG limitado pelo provedor (429). Pausando consultas por 60s.');
            } else {
                console.warn('[Xtream] Falha ao carregar EPG do canal:', streamId, e);
            }
            return [];
        }
    },
});
