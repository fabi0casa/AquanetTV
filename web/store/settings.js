/**
 * Aquanet TV - Configurações gerais (volume, tema, filtros, último canal).
 */
(function () {
    'use strict';

    const { KEYS, DEFAULT_SETTINGS, read, write, remove } = window.AquanetStoreIO;

    // getSettings() roda a cada zap e a cada tecla de volume. Manter o objeto
    // em memória evita JSON.parse + leitura síncrona do localStorage nesses
    // caminhos quentes.
    let cache = null;
    let pendingTimer = null;

    function load() {
        if (!cache) cache = Object.assign({}, DEFAULT_SETTINGS, read(KEYS.settings, {}));
        return cache;
    }

    function flush() {
        if (pendingTimer === null) return;
        clearTimeout(pendingTimer);
        pendingTimer = null;
        write(KEYS.settings, cache);
    }

    // Grava uma vez por rajada: segurar CH+ ou VOL+ não vira dezenas de
    // setItem síncronos. O valor continua o mesmo, só sai um pouco depois.
    function scheduleWrite() {
        if (pendingTimer !== null) return;
        pendingTimer = setTimeout(flush, 150);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) flush();
    });
    window.addEventListener('pagehide', flush);

    Object.assign(window.AquanetStore, {
        getSettings() {
            return Object.assign({}, load());
        },

        saveSettings(patch) {
            const next = Object.assign({}, load(), patch || {});
            cache = next;
            scheduleWrite();
            return Object.assign({}, next);
        },

        resetSettings() {
            if (pendingTimer !== null) {
                clearTimeout(pendingTimer);
                pendingTimer = null;
            }
            cache = null;
            remove(KEYS.settings);
            return Object.assign({}, DEFAULT_SETTINGS);
        }
    });
})();
