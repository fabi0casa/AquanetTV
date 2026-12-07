/**
 * HTTP client unificado.
 * No APK usa a ponte nativa do React Native (sem CORS / sem bloqueio de HTTP).
 * No navegador usa fetch normalmente.
 */
const AquanetHttp = {
    _nextId: 1,
    _pending: new Map(),

    isNativeAvailable() {
        return typeof window !== 'undefined' &&
            window.ReactNativeWebView &&
            typeof window.ReactNativeWebView.postMessage === 'function';
    },

    async request(url, options = {}) {
        const method = (options.method || 'GET').toUpperCase();
        const headers = options.headers || {};
        const timeoutMs = options.timeout || 25000;

        if (this.isNativeAvailable()) {
            return this.nativeRequest(url, { method, headers, timeoutMs });
        }

        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
        try {
            const res = await fetch(url, {
                method,
                headers,
                signal: controller ? controller.signal : undefined
            });
            const text = await res.text();
            return {
                ok: res.ok,
                status: res.status,
                headers: {},
                text
            };
        } finally {
            if (timer) clearTimeout(timer);
        }
    },

    nativeRequest(url, { method, headers, timeoutMs }) {
        return new Promise((resolve, reject) => {
            const id = this._nextId++;
            const timer = setTimeout(() => {
                this._pending.delete(id);
                const i18n = window.AquanetI18n;
                const message = i18n ? i18n.t('login.errors.timeout', { url: url }) : `Timeout: ${url}`;
                reject(new Error(message));
            }, timeoutMs);

            this._pending.set(id, { resolve, reject, timer });

            try {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'HTTP_REQUEST',
                    id,
                    url,
                    method,
                    headers
                }));
            } catch (e) {
                clearTimeout(timer);
                this._pending.delete(id);
                reject(e);
            }
        });
    },

    handleNativeResponse(payload) {
        if (!payload) return;
        const pending = this._pending.get(payload.id);
        if (!pending) return;
        this._pending.delete(payload.id);
        clearTimeout(pending.timer);

        if (payload.error) {
            pending.reject(new Error(payload.error));
            return;
        }
        pending.resolve({
            ok: Boolean(payload.ok),
            status: Number(payload.status) || 0,
            headers: payload.headers || {},
            url: typeof payload.url === 'string' ? payload.url : '',
            text: typeof payload.body === 'string' ? payload.body : ''
        });
    },

    async json(url, options = {}) {
        const res = await this.request(url, options);
        const i18n = window.AquanetI18n;
        const tr = (key, vars) => (i18n ? i18n.t(key, vars) : key);
        if (!res.ok) {
            throw new Error(tr('login.errors.http', { status: res.status, url: url }));
        }
        try {
            return JSON.parse(res.text);
        } catch (e) {
            throw new Error(tr('login.errors.invalidJson'));
        }
    },

    async text(url, options = {}) {
        const res = await this.request(url, options);
        if (!res.ok) {
            const i18n = window.AquanetI18n;
            const message = i18n ? i18n.t('login.errors.http', { status: res.status, url: url }) : `HTTP ${res.status} ${url}`;
            throw new Error(message);
        }
        return res.text;
    }
};

window.AquanetHttp = AquanetHttp;
window.__aquanetNativeHttpResolve = function (payload) {
    try {
        if (payload && typeof payload === 'string') payload = JSON.parse(payload);
        AquanetHttp.handleNativeResponse(payload);
    } catch (e) {
        console.warn('[HTTP Bridge] Resposta inválida:', e);
    }
};
