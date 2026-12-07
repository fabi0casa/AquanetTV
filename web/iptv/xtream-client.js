/**
 * Aquanet TV - Cliente Xtream Codes: autenticação e canais ao vivo.
 */
const EPG_COOLDOWN_MS = 60000;
let epgBloqueadoAte = 0;

class XtreamCodesClient {
    static isEpgThrottled() {
        return Date.now() < epgBloqueadoAte;
    }

    static sanitizeUrl(url) {
        if (!url) return '';
        let clean = url.trim();
        if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
            clean = 'http://' + clean;
        }
        return clean.replace(/\/+$/, '');
    }

    static apiUrl(server, username, password, action = '', extra = '') {
        const base = this.sanitizeUrl(server);
        let url = `${base}/player_api.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
        if (action) url += `&action=${encodeURIComponent(action)}`;
        if (extra) url += `&${extra}`;
        return url;
    }

    static async authenticate(server, username, password) {
        const i18n = window.AquanetI18n;
        const tr = (key, vars) => (i18n ? i18n.t(key, vars) : key);
        const authUrl = this.apiUrl(server, username, password);
        let data;
        try {
            data = await AquanetHttp.json(authUrl);
        } catch (err) {
            throw new Error(tr('login.errors.xtreamConnection', { error: err.message }));
        }

        if (!data || !data.user_info) {
            throw new Error(tr('login.errors.invalidUserData'));
        }
        if (Number(data.user_info.auth) === 0 || data.user_info.status === 'Disabled' || data.user_info.status === 'Expired') {
            throw new Error(data.user_info.message || tr('login.errors.invalidCredentials'));
        }

        return {
            userInfo: data.user_info,
            serverInfo: data.server_info || {}
        };
    }

    static async getLiveStreams(server, username, password) {
        const data = await AquanetHttp.json(this.apiUrl(server, username, password, 'get_live_streams'));
        if (!Array.isArray(data)) return [];
        return data;
    }

    static async getCategories(server, username, password) {
        try {
            const data = await AquanetHttp.json(this.apiUrl(server, username, password, 'get_live_categories'));
            return Array.isArray(data) ? data : [];
        } catch (e) {
            console.warn('[Xtream] Falha ao carregar categorias:', e);
            return [];
        }
    }

    static async getVodCategories(server, username, password) {
        try {
            const data = await AquanetHttp.json(this.apiUrl(server, username, password, 'get_vod_categories'));
            return Array.isArray(data) ? data : [];
        } catch (e) {
            console.warn('[Xtream] Falha ao carregar categorias de filmes:', e);
            return [];
        }
    }
}
