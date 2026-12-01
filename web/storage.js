/**
 * Aquanet TV - Persistência local
 * Centraliza configurações do usuário, favoritos, lembretes e mapa do controle remoto.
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

    const AquanetStore = {
        KEYS,
        DEFAULT_SETTINGS,

        getSettings() {
            const saved = read(KEYS.settings, {});
            return Object.assign({}, DEFAULT_SETTINGS, saved);
        },

        saveSettings(patch) {
            const next = Object.assign({}, this.getSettings(), patch || {});
            write(KEYS.settings, next);
            return next;
        },

        resetSettings() {
            remove(KEYS.settings);
            return Object.assign({}, DEFAULT_SETTINGS);
        },

        /**
         * Favoritos sao guardados por conta: trocar de conta troca a barra de favoritos.
         * Sem conta ativa, usa a chave antiga (compatibilidade com versoes anteriores).
         */
        favoritesKeyFor(accountId) {
            return accountId ? `${KEYS.favorites}:${accountId}` : KEYS.favorites;
        },

        getFavorites() {
            const key = this.favoritesKeyFor(this.getActiveAccountId());
            const list = read(key, null);
            if (Array.isArray(list)) return list;

            // Primeira conta salva herda os favoritos antigos (feitos sem sistema de contas).
            if (key !== KEYS.favorites) {
                const legacy = read(KEYS.favorites, []);
                if (Array.isArray(legacy) && legacy.length) {
                    write(key, Array.from(new Set(legacy.filter(Boolean))));
                    remove(KEYS.favorites);
                    return read(key, []);
                }
            }

            return [];
        },

        saveFavorites(list) {
            const unique = Array.from(new Set((list || []).filter(Boolean)));
            write(this.favoritesKeyFor(this.getActiveAccountId()), unique);
            return unique;
        },

        isFavorite(key) {
            return Boolean(key) && this.getFavorites().indexOf(key) !== -1;
        },

        toggleFavorite(key) {
            if (!key) return false;
            const favorites = this.getFavorites();
            const idx = favorites.indexOf(key);
            if (idx === -1) favorites.push(key);
            else favorites.splice(idx, 1);
            this.saveFavorites(favorites);
            return idx === -1;
        },

        /* ---------------- Contas salvas (credenciais por conta) ---------------- */

        accountSignature(config) {
            if (!config) return '';
            return [config.type || '', config.server || '', config.username || '', config.m3uUrl || '']
                .join('|')
                .trim()
                .toLowerCase();
        },

        getAccounts() {
            const list = read(KEYS.accounts, []);
            if (!Array.isArray(list)) return [];
            return list.filter(item => item && item.id && item.type);
        },

        saveAccounts(list) {
            const accounts = Array.isArray(list) ? list.filter(item => item && item.id && item.type) : [];
            write(KEYS.accounts, accounts);
            return accounts;
        },

        getActiveAccountId() {
            const id = read(KEYS.activeAccount, null);
            return typeof id === 'string' && id ? id : null;
        },

        setActiveAccountId(id) {
            if (id) write(KEYS.activeAccount, String(id));
            else remove(KEYS.activeAccount);
        },

        getActiveAccount() {
            const id = this.getActiveAccountId();
            if (!id) return null;
            return this.getAccounts().find(item => item.id === id) || null;
        },

        /**
         * Salva (ou atualiza) a conta usada agora e a deixa ativa.
         * A senha fica guardada para alternar de conta sem digitar de novo.
         */
        upsertAccount(config, accountId) {
            if (!config || !config.type) return null;
            const accounts = this.getAccounts();
            const now = Date.now();
            let account = accountId ? accounts.find(item => item.id === accountId) : null;

            if (!account) {
                const signature = this.accountSignature(config);
                account = accounts.find(item => this.accountSignature(item) === signature) || null;
            }

            if (account) {
                Object.assign(account, config, { lastUsedAt: now });
            } else {
                account = Object.assign({
                    id: `acc_${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`
                }, config, { createdAt: now, lastUsedAt: now });
                accounts.push(account);
            }

            this.saveAccounts(accounts);
            this.setActiveAccountId(account.id);
            return account;
        },

        removeAccount(id) {
            if (!id) return this.getAccounts();
            const accounts = this.saveAccounts(this.getAccounts().filter(item => item.id !== id));
            remove(this.favoritesKeyFor(id));
            if (this.getActiveAccountId() === id) this.setActiveAccountId(null);
            return accounts;
        },

        getReminders() {
            const list = read(KEYS.reminders, []);
            return Array.isArray(list) ? list : [];
        },

        saveReminders(list) {
            write(KEYS.reminders, Array.isArray(list) ? list : []);
            return this.getReminders();
        },

        getReminderKey(reminder) {
            if (!reminder) return '';
            return [reminder.channelKey || '', reminder.start || '', reminder.title || ''].join('|');
        },

        isReminderSet(reminder) {
            const key = this.getReminderKey(reminder);
            return this.getReminders().some(item => this.getReminderKey(item) === key);
        },

        toggleReminder(reminder) {
            if (!reminder || !reminder.channelKey || !reminder.start) return false;
            const key = this.getReminderKey(reminder);
            const list = this.getReminders();
            const idx = list.findIndex(item => this.getReminderKey(item) === key);
            if (idx === -1) {
                list.push(Object.assign({}, reminder, { id: key, notified: false }));
                this.saveReminders(list);
                return true;
            }
            list.splice(idx, 1);
            this.saveReminders(list);
            return false;
        },

        removeReminder(id) {
            const list = this.getReminders().filter(item => item.id !== id && this.getReminderKey(item) !== id);
            this.saveReminders(list);
            return list;
        },

        pruneReminders(nowMs) {
            const now = Number(nowMs) || Date.now();
            const list = this.getReminders().filter(item => {
                const stop = new Date(item.stop || item.start).getTime();
                return Number.isFinite(stop) ? stop > now - 5 * 60 * 1000 : true;
            });
            this.saveReminders(list);
            return list;
        },

        getRemoteMap() {
            const saved = read(KEYS.remote, null);
            return saved && typeof saved === 'object' ? saved : {};
        },

        saveRemoteMap(map) {
            write(KEYS.remote, map && typeof map === 'object' ? map : {});
            return this.getRemoteMap();
        },

        getRemoteProfile() {
            const saved = read(KEYS.remoteProfile, null);
            const source = saved && typeof saved === 'object' ? saved : {};
            const overrides = source.overrides && typeof source.overrides === 'object' ? source.overrides : {};
            const state = {
                activeId: typeof source.activeId === 'string' && source.activeId ? source.activeId : 'padrao',
                detectedId: typeof source.detectedId === 'string' ? source.detectedId : null,
                detectedAt: Number(source.detectedAt) || null,
                confidence: Number(source.confidence) || 0,
                overrides: overrides
            };

            // Primeira execucao com a versao nova: o mapa antigo vira override do perfil padrao.
            if (!saved) {
                const legacy = this.getRemoteMap();
                if (legacy && Object.keys(legacy).length) {
                    state.overrides.padrao = legacy;
                }
                write(KEYS.remoteProfile, state);
            }

            return state;
        },

        saveRemoteProfile(state) {
            const source = state && typeof state === 'object' ? state : {};
            const next = {
                activeId: typeof source.activeId === 'string' && source.activeId ? source.activeId : 'padrao',
                detectedId: typeof source.detectedId === 'string' ? source.detectedId : null,
                detectedAt: Number(source.detectedAt) || null,
                confidence: Number(source.confidence) || 0,
                overrides: source.overrides && typeof source.overrides === 'object' ? source.overrides : {}
            };
            write(KEYS.remoteProfile, next);
            return next;
        },

        getProviderConfig() {
            return read(KEYS.provider, null);
        },

        saveProviderConfig(config) {
            write(KEYS.provider, config || null);
        },

        clearProviderConfig() {
            remove(KEYS.provider);
        },

        getVodResume() {
            return read(KEYS.vodResume, {});
        },

        saveVodResume(key, seconds) {
            const data = this.getVodResume();
            if (key) data[key] = Math.max(0, Number(seconds) || 0);
            write(KEYS.vodResume, data);
        }
    };

    window.AquanetStore = AquanetStore;
})();
