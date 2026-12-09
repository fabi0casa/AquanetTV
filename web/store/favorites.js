/**
 * Aquanet TV - Favoritos por conta.
 * Trocar de conta troca a barra de favoritos.
 */
(function () {
    'use strict';

    const { KEYS, read, write, remove } = window.AquanetStoreIO;

    // isFavorite() é chamado por linha do guia e por card do VOD. O cache
    // evita ler e interpretar o localStorage em cada chamada.
    let cacheKey = null;
    let cacheList = null;

    Object.assign(window.AquanetStore, {
        /**
         * Sem conta ativa, usa a chave antiga (compatibilidade com versões anteriores).
         */
        favoritesKeyFor(accountId) {
            return accountId ? `${KEYS.favorites}:${accountId}` : KEYS.favorites;
        },

        getFavorites() {
            const key = this.favoritesKeyFor(this.getActiveAccountId());
            if (key === cacheKey && cacheList) return cacheList;

            const list = read(key, null);
            if (Array.isArray(list)) {
                cacheKey = key;
                cacheList = list;
                return cacheList;
            }

            // Primeira conta salva herda os favoritos antigos (feitos sem sistema de contas).
            let result = [];
            if (key !== KEYS.favorites) {
                const legacy = read(KEYS.favorites, []);
                if (Array.isArray(legacy) && legacy.length) {
                    write(key, Array.from(new Set(legacy.filter(Boolean))));
                    remove(KEYS.favorites);
                    const migrated = read(key, []);
                    result = Array.isArray(migrated) ? migrated : [];
                }
            }

            cacheKey = key;
            cacheList = result;
            return cacheList;
        },

        saveFavorites(list) {
            const unique = Array.from(new Set((list || []).filter(Boolean)));
            const key = this.favoritesKeyFor(this.getActiveAccountId());
            write(key, unique);
            cacheKey = key;
            cacheList = unique;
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
        }
    });
})();
