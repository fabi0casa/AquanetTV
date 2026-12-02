/**
 * Aquanet TV - Configuração do provedor IPTV salva.
 */
(function () {
    'use strict';

    const { KEYS, read, write, remove } = window.AquanetStoreIO;

    Object.assign(window.AquanetStore, {
        getProviderConfig() {
            return read(KEYS.provider, null);
        },

        saveProviderConfig(config) {
            write(KEYS.provider, config || null);
        },

        clearProviderConfig() {
            remove(KEYS.provider);
        }
    });
})();
