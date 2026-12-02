/**
 * Aquanet TV - Configurações gerais (volume, tema, filtros, último canal).
 */
(function () {
    'use strict';

    const { KEYS, DEFAULT_SETTINGS, read, write, remove } = window.AquanetStoreIO;

    Object.assign(window.AquanetStore, {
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
        }
    });
})();
