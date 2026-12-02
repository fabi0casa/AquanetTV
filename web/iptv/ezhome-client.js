/**
 * Cliente EzhomeTech API (Ezserver / Ezhome Portal)
 */
class EzhomeTechClient {
    static sanitizeUrl(url) {
        if (!url) return '';
        let clean = url.trim();
        if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
            clean = 'http://' + clean;
        }
        return clean.replace(/\/+$/, '');
    }

    static async getLive(server, username, password) {
        const base = this.sanitizeUrl(server);
        // Primeiro tenta endpoint JSON do EzhomeTech
        const jsonUrl = `${base}/get_live?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
        try {
            const data = await AquanetHttp.json(jsonUrl);
            if (Array.isArray(data) && data.length > 0) return data;
        } catch (e) {}

        // Fallback: playlist M3U gerada pelo EzhomeTech
        const m3uUrl = `${base}/playlist.m3u?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
        const text = await AquanetHttp.text(m3uUrl);
        return parseM3U(text);
    }
}
