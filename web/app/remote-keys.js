/**
 * Aquanet TV - Nomes e códigos das teclas de voltar/sair de cada TV.
 */
(function () {
    'use strict';

    const CODES = [4, 8, 27, 461, 10009, 10182];
    const NAMES = ['escape', 'backspace', 'browserback', 'goback', 'back', 'exit'];

    function isBackKey(key, code) {
        const value = Number(code) || 0;
        if (value) return CODES.indexOf(value) !== -1;
        return NAMES.indexOf(String(key || '').toLowerCase()) !== -1;
    }

    window.AquanetRemoteKeys = {
        BACK_CODES: CODES,
        BACK_NAMES: NAMES,
        isBackKey: isBackKey
    };
})();
