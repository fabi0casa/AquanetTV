/**
 * Cliente FastoCloud API
 */
class FastoCloudClient {
    static sanitizeUrl(url) {
        if (!url) return '';
        let clean = url.trim();
        if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
            clean = 'http://' + clean;
        }
        return clean.replace(/\/+$/, '');
    }

    static async getStreams(server, username, password) {
        const base = this.sanitizeUrl(server);
        const headers = {};
        if (username) {
            headers['Authorization'] = 'Basic ' + btoa(`${username}:${password}`);
        }

        const apiUrl = `${base}/api/v1/streams`;
        try {
            const data = await AquanetHttp.json(apiUrl, { headers });
            if (Array.isArray(data?.streams)) return data.streams;
            if (Array.isArray(data)) return data;
        } catch (e) {}

        // Fallback playlist HLS/M3U do FastoCloud
        const m3uUrl = `${base}/playlist.m3u8`;
        const text = await AquanetHttp.text(m3uUrl, { headers });
        return parseM3U(text);
    }
}
