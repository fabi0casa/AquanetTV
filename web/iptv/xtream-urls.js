/**
 * Aquanet TV - Cliente Xtream Codes: montagem de URLs de mídia.
 */
Object.assign(XtreamCodesClient, {
    buildStreamUrl(server, username, password, streamId, container = 'm3u8') {
        const base = this.sanitizeUrl(server);
        return `${base}/live/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${streamId}.${container}`;
    },

    buildVodUrl(server, username, password, streamId, container = 'mp4') {
        const base = this.sanitizeUrl(server);
        return `${base}/movie/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${streamId}.${container || 'mp4'}`;
    },

    buildSeriesUrl(server, username, password, episodeId, container = 'mp4') {
        const base = this.sanitizeUrl(server);
        return `${base}/series/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${episodeId}.${container || 'mp4'}`;
    },
});
