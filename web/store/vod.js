/**
 * Aquanet TV - Retomada de filmes e séries do VOD.
 */
(function () {
    'use strict';

    const { KEYS, read, write } = window.AquanetStoreIO;

    Object.assign(window.AquanetStore, {
        getVodResume() {
            return read(KEYS.vodResume, {});
        },

        saveVodResume(key, seconds) {
            const data = this.getVodResume();
            if (key) data[key] = Math.max(0, Number(seconds) || 0);
            write(KEYS.vodResume, data);
        }
    });
})();
