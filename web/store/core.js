/**
 * Aquanet TV - Núcleo da persistência local.
 * Chaves, padrões e leitura/escrita segura do localStorage.
 */
(function () {
    'use strict';

    const KEYS = {
        settings: 'aquanet_settings_v1',
        favorites: 'aquanet_favorites_v1',
        accounts: 'aquanet_accounts_v1',
        activeAccount: 'aquanet_active_account_v1',
        reminders: 'aquanet_reminders_v1',
        remote: 'aquanet_remote_map_v1',
        remoteProfile: 'aquanet_remote_profile_v1',
        provider: 'aquanet_iptv_provider_config',
        vodResume: 'aquanet_vod_resume_v1'
    };

    const DEFAULT_SETTINGS = {
        volume: 0.7,
        muted: false,
        crt: false,
        filter: 'none',
        screenEffect: 'none',
        screenEffects: [],
        lastChannelKey: null,
        lastChannelName: null,
        activePlaylistId: 'all',
        lastGuideTab: 'all',
        notificationsEnabled: true,
        firstRunDone: false,
        language: null,
        theme: 'aquanet'
    };

    function safeParse(raw, fallback) {
        if (!raw) return fallback;
        try {
            const parsed = JSON.parse(raw);
            return parsed === null || parsed === undefined ? fallback : parsed;
        } catch (e) {
            return fallback;
        }
    }

    function read(key, fallback) {
        try {
            return safeParse(window.localStorage.getItem(key), fallback);
        } catch (e) {
            return fallback;
        }
    }

    function write(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.warn('[Storage] Falha ao salvar', key, e);
        }
    }

    function remove(key) {
        try {
            window.localStorage.removeItem(key);
        } catch (e) {}
    }

    window.AquanetStore = { KEYS, DEFAULT_SETTINGS };
    window.AquanetStoreIO = { KEYS, DEFAULT_SETTINGS, read, write, remove };
})();
