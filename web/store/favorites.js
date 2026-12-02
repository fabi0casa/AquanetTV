/**
 * Aquanet TV - Favoritos por conta.
 * Trocar de conta troca a barra de favoritos.
 */
(function () {
    'use strict';

    const { KEYS, read, write, remove } = window.AquanetStoreIO;

    Object.assign(window.AquanetStore, {
        /**
         * Sem conta ativa, usa a chave antiga (compatibilidade com versões anteriores).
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
        }
    });
})();
